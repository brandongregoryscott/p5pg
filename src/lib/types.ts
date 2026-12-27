type Command = {
    hint?: string;
    id: string;
    label: string;
    onRun: () => void;
};

type Project = {
    createdAt: number;
    id: string;
    name: string;
    updatedAt: number;
};

type ProjectVersion = {
    createdAt: number;
    id: string;
    name: string;
    /** Absent on versions from before notes existed. */
    note?: string;
    parentVersionId: null | string;
    projectId: string;
};

type FileLanguage = "javascript" | "typescript";

type ProjectFile = {
    content: string;
    id: string;
    isEntry: boolean;
    name: string;
    order: number;
    projectId: string;
    versionId: string;
};

export type { Command, FileLanguage, Project, ProjectFile, ProjectVersion };
