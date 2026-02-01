import { Scalar, YAMLSeq } from "yaml";

const recursiveResolve = (data) => {
    if (data instanceof YAMLSeq) {
        return data.items.map(item => {
            if (item instanceof Scalar) return item.value;
            return recursiveResolve(item);
        })
    }

    throw new Error('Recursive resolution failed, because given data does not belong to configured types: ', data);
}

// This is not the correct YAML-to-JSON conversion for CFTs. It’s only an intermediate layer used to simplify the transformation process.
export const IntrinsicTags = [
    {
        tag: "!Ref",
        resolve: str => ({ "!Ref": str })
    },
    {
        tag: "!Sub",
        resolve: str => ({ "!Sub": str })
    },
    {
        tag: "!GetAtt",
        resolve: str => {
            return { "!GetAtt": str };
        }
    },
    {
        tag: '!Join',
        collection: 'seq',
        resolve: seq => ({ '!Join': recursiveResolve(seq) })
    },
    {
        tag: "!If",
        resolve: str => ({ "!If": str })
    },
    {
        tag: "!Equals",
        resolve: str => ({ "!Equals": str })
    },
    {
        tag: "!And",
        resolve: str => ({ "!And": str })
    },
    {
        tag: "!Or",
        resolve: str => ({ "!Or": str })
    },
    {
        tag: "!Not",
        resolve: str => ({ "!Not": str })
    },
    {
        tag: "!FindInMap",
        resolve: str => ({ "!FindInMap": str })
    },
    {
        tag: "!Select",
        resolve: str => ({ "!Select": str })
    },
    {
        tag: "!Base64",
        resolve: str => ({ "!Base64": str })
    },
    {
        tag: "!ImportValue",
        resolve: str => ({ "!ImportValue": str })
    },
    {
        tag: "!Condition",
        resolve: str => ({ "!Condition": str })
    }
];