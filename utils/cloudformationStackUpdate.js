import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  CloudFormationClient,
  UpdateStackCommand,
  DescribeStacksCommand,
  GetTemplateCommand,
  Capability,
  CreateStackCommand,
  ValidateTemplateCommand,
} from "@aws-sdk/client-cloudformation";

const __filename = fileURLToPath(import.meta.url);
const __parentPath = path.basename(path.dirname(__filename));
const __dirname = __filename.split(__parentPath)[0];

const client = new CloudFormationClient();

export const getTemplate = async (stackName) => {
  const input = {
    StackName: stackName,
  };
  const command = new GetTemplateCommand(input);
  const response = await client.send(command);

  return response;
};

export const cloudformationStackDescribe = async (stackName) => {
  const input = {
    StackName: stackName,
  };
  const command = new DescribeStacksCommand(input);
  const response = await client.send(command);

  return response;
};

export const cloudformationStackValidate = async (filePath) => {
  const templateBody = fs.readFileSync(filePath,
    {
      encoding: "utf-8",
    }
  );

  const input = {
    TemplateBody: templateBody
  };
  const command = new ValidateTemplateCommand(input);
  const response = await client.send(command);

  return response['$metadata'].httpStatusCode;
};

const cloudformationStackUpdate = async (stackName, updatableParameters, dir = "aws-cfts") => {
  let isStackExists = false;
  let currentParameters = [];

  try {
    const currentStackDetails = await cloudformationStackDescribe(stackName);

    currentParameters = currentStackDetails.Stacks[0].Parameters;

    const isSkipped = updatableParameters.every((updatableParameter) =>
      currentParameters.some(
        (currentParameter) =>
          currentParameter.ParameterKey === updatableParameter.ParameterKey &&
          currentParameter.ParameterValue === updatableParameter.ParameterValue
      )
    );

    /* 
      skip if parameters are already updated
      optional check, as this is validated during stack update    
    */
    if (isSkipped) {
      console.log(
        `Info: No parameter changes are detected for stack: ${stackName}`
      );
    }

    isStackExists = true;
  } catch (error) {
    console.error("Stack Describte failed due to: ", error.message);
  }

  const templateBody = fs.readFileSync(
    `${__dirname}${dir}\\${stackName}.yaml`,
    {
      encoding: "utf-8",
    }
  );

  const input = {
    StackName: stackName,
    Capabilities: [Capability.CAPABILITY_NAMED_IAM],
    Parameters: [...currentParameters, ...updatableParameters],
    TemplateBody: templateBody,
    DisableRollback: false,
  };

  const command = isStackExists ? new UpdateStackCommand(input) : new CreateStackCommand(input);
  await client.send(command);
  console.log(`Info: Update completed for stack: ${stackName}`);
};

export const cloudformationStackCreate = async (stackName, updatableParameters) => {
  const templateBody = fs.readFileSync(
    `${__dirname}aws-cfts\\${stackName}.yaml`,
    {
      encoding: "utf-8",
    }
  );

  const input = {
    StackName: stackName,
    Capabilities: [Capability.CAPABILITY_NAMED_IAM],
    Parameters: [...updatableParameters],
    TemplateBody: templateBody,
    DisableRollback: false,
  };

  const command = new CreateStackCommand(input);
  await client.send(command);
  console.log(`Info: Create completed for stack: ${stackName}`);
};

export default cloudformationStackUpdate;
