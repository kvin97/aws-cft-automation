/*
    This contains the updatable stack details
    You can update stack names and the required parameters for each stack
*/

const updatableStackDetails = [
  {
    stacks: ["aws-cft-automation-test-pipeline"],
    parameters: [
      {
        ParameterKey: "AppName",
        ParameterValue: "AWS CFT Automation Test App",
      },
      {
        ParameterKey: "S3ObjectKey",
        ParameterValue: "aws-cft-automation-test-app-ui.zip",
      },
    ],
  },
];

export default updatableStackDetails;
