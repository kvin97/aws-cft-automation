import fs from "fs";
import cloudformationStackUpdate, { cloudformationStackCreate, cloudformationStackDescribe } from "./utils/cloudformationStackUpdate.js";
import updatableStackDetails from "./constants/updatableStackDetails.js";

// This creates or updates a stack
const stacksUpdate = async () => {
  const updatedResults = [];

  for (const stackDetails of updatableStackDetails) {
    const { stacks, parameters } = stackDetails;
    for (const stack of stacks) {
      let isNew = false;

      try {
        await cloudformationStackDescribe(stack);
        console.log(`Stack: ${stack} exists and proceed to update`);
      } catch (error) {
        console.error(`Stack: ${stack} does not exists and end up with error: ${error.message}`);
        isNew = true;
      }

      try {
        if (isNew) await cloudformationStackCreate(stack, parameters);
        else await cloudformationStackUpdate(stack, parameters);

        updatedResults.push({
          stack: stack,
          status: "COMPLETED",
          error: "",
        });
      } catch (error) {
        console.error(
          `Stack creation/update failed for stack: ${stack} with error: ${error.message}`
        );

        updatedResults.push({
          stack: stack,
          status: "FAILED",
          error: error.message,
        });
      }
    }
  }

  fs.writeFileSync(
    "./resolved-json/cftUpdates.json",
    JSON.stringify(updatedResults)
  );
};

stacksUpdate();
