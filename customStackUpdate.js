import fs from "fs";
import yaml from "yaml";
import { IntrinsicTags } from "./constants/intrinsicTags.js";
import cloudformationStackUpdate, { cloudformationStackValidate } from "./utils/cloudformationStackUpdate.js";
import { stackResourceUpdate } from "./utils/stackResourceUpdate.js";
import updatableStackDetails from "./constants/updatableStackDetails.js";

const bulkStackUpdate = async () => {
    // Get cfts to update from aws-cfts directory
    const dirents = fs.readdirSync("./aws-cfts", {
        encoding: "utf-8",
        withFileTypes: true,
    });

    // Get stack file names without ext (for this, you need to provide the list of stacks in ./constants/updatableStackDetails.js)
    const files = dirents
        .filter((entry) => entry.name !== ".gitignore")
        .map(({ name }) => name.split(".")[0]);

    const updateLogs = [];

    // Then process each file separately
    for (const file of files) {
        try {
            console.log("File Path to be processed: ", file);

            // Fetch updatable parameters for the stack
            const updatableParameters = updatableStackDetails.
                find((stackDetails) => {
                    const filteredStack = stackDetails.stacks.find(stackName => stackName.split('.')[0] === file);

                    return !!filteredStack;

                }).parameters || [];

            // Convert YAML files to JSON to simplify the transformation
            const jsonContent = yamlToJson("aws-cfts", file, "old-cfts-json");
            jsonToYaml("old-cfts-json", file, "new-cfts");

            // Update the CFT JSON by adding the new resources and removing the unnecessary ones
            const updatedJsonContent = stackResourceUpdate(jsonContent);
            fs.writeFileSync(
                `./new-cfts-json/${file}.json`,
                JSON.stringify(updatedJsonContent, null, 2),
                { encoding: "utf-8" },
            );

            // Transform updated CFT JSON to YAML for AWS CFT update
            jsonToYaml("new-cfts-json", file, "new-cfts");

            // Validate the updated CFT against cloudformation
            const respStatus = await cloudformationStackValidate(
                `./new-cfts/${file}.yaml`,
            );

            if (respStatus === 200)
                console.log(`CFT validation passed for ./new-cfts/${file}.yaml`);
            else throw new Error(`CFT validation failed for ./new-cfts/${file}.yaml`);

            // Update the CFT in AWS and create the stack
            await cloudformationStackUpdate(
                file,
                updatableParameters,
                "new-cfts",
            );

            updateLogs.push(`[INFO] ${file} updated successfully`);
        } catch (error) {
            console.log(`File: ${file} Processing failed due to ${error.message}`);
            updateLogs.push(`[ERROR] ${file} update failed due to ${error.message}`);
        }
    }

    fs.writeFileSync(
        "stack-migration-cft-update-logs.txt",
        updateLogs.join("\n"),
        { encoding: "utf-8" },
    );
};

const yamlToJson = (inDir, file, outDir) => {
    const fileContent = fs.readFileSync(`./${inDir}/${file}.yaml`, {
        encoding: "utf-8",
    });
    const jsonContent = yaml.parse(fileContent, { customTags: IntrinsicTags });

    fs.writeFileSync(
        `./${outDir}/${file}.json`,
        JSON.stringify(jsonContent, null, 2),
        { encoding: "utf-8" },
    );

    return jsonContent;
};

// This modifier is required to update intrinsic function notations to make them compatible with AWS Cloudformation
const updateYamlContent = (content) => {
    let modifiedContent = content;

    const replacements = {
        '"!Ref":': "!Ref",
        '"!Sub":': "!Sub",
        '"!GetAtt":': "!GetAtt",
        '"!Join":': "!Join",
        '"!If":': "!If",
        '"!Equals":': "!Equals",
        '"!And":': "!And",
        '"!Or":': "!Or",
        '"!Not":': "!Not",
        '"!FindInMap":': "!FindInMap",
        '"!Select":': "!Select",
        '"!Base64":': "!Base64",
        '"!ImportValue":': "!ImportValue",
        '"!Condition":': "!Condition",
    };

    for (const key of Object.keys(replacements)) {
        modifiedContent = modifiedContent.replaceAll(key, replacements[key]);
    }

    return modifiedContent;
};

const jsonToYaml = (inDir, file, outDir) => {
    const fileContent = JSON.parse(
        fs.readFileSync(`./${inDir}/${file}.json`, { encoding: "utf-8" }),
    );

    const yamlRawContent = yaml.stringify(fileContent);
    const modifiedYamlContent = updateYamlContent(yamlRawContent);

    fs.writeFileSync(`./${outDir}/${file}.yaml`, modifiedYamlContent, {
        encoding: "utf-8",
    });
};

bulkStackUpdate();
