import {
    GITHUB_BRANCH,
    GITHUB_OWNER,
    GITHUB_REPO_NAME,
    GITHUB_SECRET_TOKEN,
    OUTPUTS_TO_DELETE,
    PIPELINE,
    PIPELINE_CODEBUILD_STAGE,
    PIPELINE_SOURCE_STAGE,
    PIPELINE_WEBHOOK,
    RESOURCES_TO_DELETE,
    S3_OBJECT_KEY,
} from "../constants/stackMigration.js";

/* This function needs to be customized as per user requirements 
   In this case;
    - Removal of existing S3 source bucket
    - Update source stage in codepipeline to Github replacing S3
    - Create Github webhook integration
    - Update parameter section to include Github owner, repository and PAT tokens required for webhook integration
*/
export const stackResourceUpdate = (jsonContent) => {
    // ***************** Parameters update ***********************
    jsonContent.Parameters[GITHUB_OWNER] = {
        Type: "String",
        Default: "Github Owner Name",
    };
    jsonContent.Parameters[GITHUB_REPO_NAME] = {
        Type: "String",
        Default: "Github Repository Name",
    };
    jsonContent.Parameters[GITHUB_BRANCH] = {
        Type: "String",
        Default: "Github Repository Branch",
    };
    jsonContent.Parameters[GITHUB_SECRET_TOKEN] = {
        Type: "String",
        Default: "Github PAT Token",
    };

    // ***************** Resource update ***********************
    // Resource - delete github webhook integration
    for (const resource of RESOURCES_TO_DELETE) {
        delete jsonContent.Resources[resource];
    }

    // Resource - add pipeline webhook
    jsonContent.Resources[PIPELINE_WEBHOOK] = {
        Type: "AWS::CodePipeline::Webhook",
        Properties: {
            Authentication: "GITHUB_HMAC",
            AuthenticationConfiguration: {
                SecretToken: {
                    "!Ref": GITHUB_SECRET_TOKEN,
                },
            },
            Filters: [
                {
                    JsonPath: "$.ref",
                    MatchEquals: "refs/heads/{Branch}",
                },
            ],
            TargetPipeline: {
                "!Ref": "Pipeline",
            },
            TargetAction: "Source-Action",
            Name: { "!Sub": "${AWS::StackName}-source-artifact" },
            TargetPipelineVersion: {
                "!GetAtt": ["Pipeline", "Version"],
            },
            RegisterWithThirdParty: true,
        },
    };

    // Resource - in codepipeline Source stage, replace github integration with S3 source action - This is dummy stage
    const stages = jsonContent.Resources[PIPELINE].Properties.Stages;
    const sourceStage = stages.find(
        (stage) => stage.Name === PIPELINE_SOURCE_STAGE,
    );
    const buildStage = stages.find(
        (stage) => stage.Name === PIPELINE_CODEBUILD_STAGE,
    );

    // Resource - update source stage with Github source action
    if (sourceStage) {
        const sourceAction = sourceStage.Actions[0];

        sourceAction.ActionTypeId = {
            Category: "Source",
            Owner: "ThirdParty",
            Version: 1,
            Provider: "GitHub",
        };

        sourceAction.OutputArtifacts = [
            {
                Name: { "!Sub": "${AWS::StackName}-source-artifact" },
            },
        ];

        sourceAction.Configuration = {
            Owner: { "!Ref": GITHUB_OWNER },
            Repo: { "!Ref": GITHUB_REPO_NAME },
            Branch: { "!Ref": GITHUB_BRANCH },
            OAuthToken: { "!Ref": GITHUB_SECRET_TOKEN },
            PollForSourceChanges: false,
        };
        sourceAction.RunOrder = 1;
    }

    // Resource - update build stage input artifact with source artifact from Github source
    if (buildStage) {
        const buildAction = buildStage.Actions[0];
        buildAction.InputArtifacts = [
            {
                Name: { "!Sub": "${AWS::StackName}-source-artifact" },
            },
        ]
    }

    // ***************** Output update ***********************
    // Output - update PipelineWebhook
    jsonContent.Outputs["PipelineWebhook"] = {
        Value: {
            "!Ref": "PipelineWebhook",
        },
    };

    // Output - delete S3 source bucket output
    for (const output of OUTPUTS_TO_DELETE) {
        delete jsonContent.Outputs[output];
    }

    return jsonContent;
};
