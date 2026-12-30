import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface CreateMemberApplicationData {
  memberApplication_insert: MemberApplication_Key;
}

export interface CreateMemberApplicationVariables {
  memberId: string;
  fullName: string;
  parentName: string;
  gender: string;
  dateOfBirth: DateString;
  age?: number | null;
  mobile: string;
  state: string;
  district: string;
  lokSabha?: string | null;
  assembly?: string | null;
  address: string;
  community?: string | null;
  occupation?: string | null;
  className?: string | null;
  wardNumber?: string | null;
  localBody?: string | null;
  education?: string | null;
  aadhaar?: string | null;
  voterId?: string | null;
  politicalAffiliation?: string | null;
  socialWork?: string | null;
  applicationDate?: string | null;
  place?: string | null;
  photoDataUrl: string;
  signatureDataUrl: string;
}

export interface ListMemberApplicationsData {
  memberApplications: ({
    id: UUIDString;
    memberId: string;
    fullName: string;
    parentName: string;
    gender: string;
    dateOfBirth: DateString;
    age?: number | null;
    mobile: string;
    state: string;
    district: string;
    lokSabha?: string | null;
    assembly?: string | null;
    address: string;
    community?: string | null;
    occupation?: string | null;
    className?: string | null;
    wardNumber?: string | null;
    localBody?: string | null;
    education?: string | null;
    aadhaar?: string | null;
    voterId?: string | null;
    politicalAffiliation?: string | null;
    socialWork?: string | null;
    applicationDate?: string | null;
    place?: string | null;
    photoDataUrl: string;
    signatureDataUrl: string;
    status: string;
    submittedAt: TimestampString;
  } & MemberApplication_Key)[];
}

export interface MemberApplication_Key {
  id: UUIDString;
  __typename?: 'MemberApplication_Key';
}

interface CreateMemberApplicationRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateMemberApplicationVariables): MutationRef<CreateMemberApplicationData, CreateMemberApplicationVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateMemberApplicationVariables): MutationRef<CreateMemberApplicationData, CreateMemberApplicationVariables>;
  operationName: string;
}
export const createMemberApplicationRef: CreateMemberApplicationRef;

export function createMemberApplication(vars: CreateMemberApplicationVariables): MutationPromise<CreateMemberApplicationData, CreateMemberApplicationVariables>;
export function createMemberApplication(dc: DataConnect, vars: CreateMemberApplicationVariables): MutationPromise<CreateMemberApplicationData, CreateMemberApplicationVariables>;

interface ListMemberApplicationsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListMemberApplicationsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListMemberApplicationsData, undefined>;
  operationName: string;
}
export const listMemberApplicationsRef: ListMemberApplicationsRef;

export function listMemberApplications(options?: ExecuteQueryOptions): QueryPromise<ListMemberApplicationsData, undefined>;
export function listMemberApplications(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListMemberApplicationsData, undefined>;

