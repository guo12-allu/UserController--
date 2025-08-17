
/*
 * -------------------------------------------------------
 * THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)
 * -------------------------------------------------------
 */

/* tslint:disable */
/* eslint-disable */

export interface CreateExperienceDto {
    placeName: string;
    address: string;
    startDate: string;
    endDate: string;
    userId: number;
}

export interface UpdateExperienceDto {
    placeName?: Nullable<string>;
    address?: Nullable<string>;
    startDate?: Nullable<string>;
    endDate?: Nullable<string>;
    userId: number;
}

export interface CreateSkillDto {
    name: string;
    description?: Nullable<string>;
    userIds?: Nullable<number[]>;
}

export interface UpdateSkillDto {
    name?: Nullable<string>;
    description?: Nullable<string>;
    userIds?: Nullable<number[]>;
}

export interface CreateUnitDto {
    unitCode: string;
    unitName: string;
    userIds?: Nullable<number[]>;
}

export interface FileUploadInput {
    filename: string;
    mimetype: string;
    buffer: string;
}

export interface UpdateUnitDto {
    unitCode?: Nullable<string>;
    unitName?: Nullable<string>;
    userIds?: Nullable<number[]>;
}

export interface CreateUserFileInput {
    name: string;
    type: string;
    base64Content: string;
    userId: number;
}

export interface CreateUserDto {
    isEnable?: Nullable<boolean>;
    password: string;
    username: string;
    uuid: string;
    phone: string;
    address?: Nullable<string>;
    gender?: Nullable<string>;
    age?: Nullable<string>;
    unitId?: Nullable<number>;
    skillIds?: Nullable<Nullable<number>[]>;
}

export interface UpdateUserDto {
    isEnable?: Nullable<boolean>;
    password?: Nullable<string>;
    username?: Nullable<string>;
    uuid?: Nullable<string>;
    phone?: Nullable<string>;
    address?: Nullable<string>;
    gender?: Nullable<string>;
    age?: Nullable<string>;
    unitId?: Nullable<number>;
    skillIds?: Nullable<Nullable<number>[]>;
}

export interface IQuery {
    _empty(): Nullable<string> | Promise<Nullable<string>>;
    findAllExperience(): Experience[] | Promise<Experience[]>;
    findExperienceById(id: string): Nullable<Experience> | Promise<Nullable<Experience>>;
    findExperienceByUserId(userId: string): Experience[] | Promise<Experience[]>;
    getSkillsByUser(userId: number): Skill[] | Promise<Skill[]>;
    getSkillById(id: number): Skill | Promise<Skill>;
    getAllSkills(): Nullable<Nullable<Skill>[]> | Promise<Nullable<Nullable<Skill>[]>>;
    usersBySkill(skillId: number): User[] | Promise<User[]>;
    findAllUnit(): Unit[] | Promise<Unit[]>;
    findOneUnit(id: string): Unit | Promise<Unit>;
    getUserFiles(userId: number): UserFile[] | Promise<UserFile[]>;
    getUserByName(username: string, page?: Nullable<number>, pageSize?: Nullable<number>): PagedUserResult | Promise<PagedUserResult>;
    getAllUser(page?: Nullable<number>, pageSize?: Nullable<number>): PagedUserResult | Promise<PagedUserResult>;
    getUserByUuid(uuid: string, page?: Nullable<number>, pageSize?: Nullable<number>): PagedUserResult | Promise<PagedUserResult>;
}

export interface IMutation {
    _empty(): Nullable<string> | Promise<Nullable<string>>;
    createExperience(input: CreateExperienceDto): Experience | Promise<Experience>;
    updateExperience(id: string, input: UpdateExperienceDto): Nullable<Experience> | Promise<Nullable<Experience>>;
    deleteExperience(id: string): boolean | Promise<boolean>;
    addExistingExperienceToUser(userId: string, experienceId: string): User | Promise<User>;
    createSkill(createSkillDto: CreateSkillDto): Skill | Promise<Skill>;
    updateSkill(id: number, updateSkillDto: UpdateSkillDto): Skill | Promise<Skill>;
    deleteSkill(id: number): boolean | Promise<boolean>;
    addUserToSkill(skillId: string, userId: string): Skill | Promise<Skill>;
    removeUserFromSkill(skillId: string, userId: string): Skill | Promise<Skill>;
    createUnit(createUnitDto: CreateUnitDto): Unit | Promise<Unit>;
    updateUnit(id: number, updateUnitDto: UpdateUnitDto): Unit | Promise<Unit>;
    deleteUnit(id: number): boolean | Promise<boolean>;
    addUserToUnit(unitId: number, userId: number): Unit | Promise<Unit>;
    removeUserFromUnit(unitId: number, userId: number): Unit | Promise<Unit>;
    importUnits(base64String: string): ImportResult | Promise<ImportResult>;
    exportUnits(searchTerm?: Nullable<string>): string | Promise<string>;
    uploadUserFile(input: CreateUserFileInput): UserFile | Promise<UserFile>;
    deleteUserFile(fileId: string, userId: number): boolean | Promise<boolean>;
    createUser(createUserDto: CreateUserDto): User | Promise<User>;
    updateUser(id: number, updateUserDto: UpdateUserDto): Nullable<User> | Promise<Nullable<User>>;
    deleteUser(id: number): Nullable<number> | Promise<Nullable<number>>;
    addSkillsToUser(userId: number, skillIds: number[]): User | Promise<User>;
    removeSkillsFromUser(userId: number, skillIds: number[]): User | Promise<User>;
    setUserSkills(userId: number, skillIds: number[]): User | Promise<User>;
}

export interface Experience {
    id: string;
    placeName: string;
    address: string;
    startDate: string;
    endDate: string;
    userId: number;
    user: User;
}

export interface Skill {
    id: string;
    name: string;
    description?: Nullable<string>;
    users: User[];
}

export interface ImportResult {
    successCount: number;
    failed: ImportFailure[];
    total: number;
}

export interface ImportFailure {
    data: JSON;
    error: string;
}

export interface Unit {
    id: string;
    unitCode: string;
    unitName: string;
    users: User[];
}

export interface UserFile {
    id: string;
    name: string;
    size: number;
    type: string;
    url: string;
    uploadTime: DateTime;
    userId: number;
}

export interface User {
    id: number;
    uuid: string;
    username: string;
    password: string;
    phone: string;
    gender: string;
    age: number;
    unitId?: Nullable<number>;
    address?: Nullable<string>;
    isEnable: boolean;
    unit?: Nullable<Unit>;
    experiences?: Nullable<Experience[]>;
    skills?: Nullable<Skill[]>;
    files?: Nullable<Nullable<UserFile>[]>;
}

export interface PagedUserResult {
    users: Nullable<User>[];
    total: number;
    page: number;
    pageSize: number;
}

export type DateTime = any;
export type Upload = any;
export type JSON = any;
type Nullable<T> = T | null;
