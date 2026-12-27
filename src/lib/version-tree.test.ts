import { describe, expect, it } from "vitest";
import type { ProjectVersion } from "@/lib/types";
import { VersionTree } from "@/lib/version-tree";

function version(
    name: string,
    parent: null | string,
    createdAt: number
): ProjectVersion {
    return {
        createdAt,
        id: name,
        name,
        parentVersionId: parent,
        projectId: "project",
    };
}

describe("VersionTree", () => {
    it("keeps a straight line of forks on one lane, oldest first", () => {
        const nodes = VersionTree.build([
            version("v3", "v2", 3),
            version("v2", "v1", 2),
            version("v1", null, 1),
        ]);

        expect(nodes.map((node) => node.version.name)).toEqual([
            "v1",
            "v2",
            "v3",
        ]);
        expect(nodes.map((node) => node.lane)).toEqual([0, 0, 0]);
        expect(nodes.map((node) => node.parentIndex)).toEqual([null, 0, 1]);
    });

    it("opens a new lane for a second fork of the same version", () => {
        const nodes = VersionTree.build([
            version("v1", null, 1),
            version("v2", "v1", 2),
            version("v3", "v1", 3),
            version("v4", "v3", 4),
            version("v5", "v2", 5),
        ]);

        expect(nodes.map((node) => node.lane)).toEqual([0, 0, 1, 1, 0]);
    });

    it("treats a version whose parent is missing as its own root", () => {
        const nodes = VersionTree.build([
            version("v1", null, 1),
            version("v2", "gone", 2),
        ]);

        expect(nodes[1]).toMatchObject({ lane: 1, parentIndex: null });
    });

    it("names the next version after the first free number", () => {
        const versions = [version("v1", null, 1), version("v3", "v1", 2)];

        expect(VersionTree.getNextName(versions)).toBe("v4");
        expect(VersionTree.getNextName(versions.slice(0, 1))).toBe("v2");
    });
});
