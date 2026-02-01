// Change following parameters/resources namings according to your pipeline structure
export const GITHUB_OWNER = "GithubOwner"; // parameter
export const GITHUB_REPO_NAME = "GithubRepoName"; // parameter
export const GITHUB_BRANCH = "GithubBranch"; // parameter
export const GITHUB_SECRET_TOKEN = "GithubSecretToken"; // parameter
export const S3_OBJECT_KEY = "S3ObjectKey"; // parameter
export const CODEBUILD_SEC_GROUP = "CodeBuildSecurityGroup"; // parameter
export const CODEBUILD_ROLE = "CodeBuildRole"; // resource
export const CODEPIPELINE_ROLE = "CodePipelineRole"; // resource
export const PIPELINE = "Pipeline"; // resource
export const PIPELINE_WEBHOOK = "PipelineWebhook"; // resource
export const PIPELINE_SOURCE_STAGE = "Source"; // source stage resource in pipeline
export const PIPELINE_CODEBUILD_STAGE = "Build-And-Deploy"; // source stage resource in pipeline

// Change these resources to be deleted according to your pipeline structure
export const RESOURCES_TO_DELETE = []; // SourceBucket
export const OUTPUTS_TO_DELETE = [];

// update github PAT token specific to your team
export const githubUpdatedParameters = [
    {
        ParameterKey: GITHUB_SECRET_TOKEN,
        ParameterValue: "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",
    },
];
