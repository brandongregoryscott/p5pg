import { sortBy } from "lodash-es";
import type { ProjectVersion } from "@/lib/types";

type VersionNode = {
    lane: number;
    parentIndex: null | number;
    version: ProjectVersion;
};

class VersionTree {
    /**
     * Lay versions out oldest first. A version's first fork carries on its
     * lane; every later fork of the same version opens a new one.
     */
    static build(versions: ProjectVersion[]): VersionNode[] {
        return sortBy(versions, "createdAt").reduce<VersionNode[]>(
            (nodes, version) => {
                const parentIndex = nodes.findIndex(
                    (node) => node.version.id === version.parentVersionId
                );
                const hasSibling = nodes.some(
                    (node) =>
                        parentIndex !== -1 && node.parentIndex === parentIndex
                );
                const nextLane =
                    Math.max(-1, ...nodes.map((node) => node.lane)) + 1;

                return [
                    ...nodes,
                    {
                        lane:
                            parentIndex === -1 || hasSibling
                                ? nextLane
                                : nodes[parentIndex].lane,
                        parentIndex: parentIndex === -1 ? null : parentIndex,
                        version,
                    },
                ];
            },
            []
        );
    }

    static getNextName(versions: ProjectVersion[]): string {
        const names = new Set(versions.map((version) => version.name));

        const findFree = (count: number): string =>
            names.has(`v${count}`) ? findFree(count + 1) : `v${count}`;

        return findFree(versions.length + 1);
    }
}

export type { VersionNode };
export { VersionTree };
