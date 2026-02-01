/*
    This contains the updatable stack details
    You can update stack names and the required parameters for each stack
*/

// You can use this for initial CFT creation using update:stacks script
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

// You can use this for bulk update with update:stack-migration script for transitioning from S3 source to Github source
// const updatableStackDetails = [
//   {
//     stacks: ["aws-cft-automation-test-pipeline"],
//     parameters: [
//       {
//         ParameterKey: "GithubOwner",
//         ParameterValue: "Your Github Owner Name",
//       },
//       {
//         ParameterKey: "GithubRepoName",
//         ParameterValue: "Your Github Repository Name",
//       },
//       {
//         ParameterKey: "GithubBranch",
//         ParameterValue: "Your Github Repository Branch",
//       },
//       {
//         ParameterKey: "GithubSecretToken",
//         ParameterValue: "Your Github PAT token",
//       },
//     ],
//   },
// ];

export default updatableStackDetails;
