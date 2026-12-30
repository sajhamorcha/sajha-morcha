# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `example`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*ListMemberApplications*](#listmemberapplications)
- [**Mutations**](#mutations)
  - [*CreateMemberApplication*](#creatememberapplication)

# Accessing the connector
A connector is a collection of Queries and Mutations. One SDK is generated for each connector - this SDK is generated for the connector `example`. You can find more information about connectors in the [Data Connect documentation](https://firebase.google.com/docs/data-connect#how-does).

You can use this generated SDK by importing from the package `@sajhamorcha/dataconnect` as shown below. Both CommonJS and ESM imports are supported.

You can also follow the instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#set-client).

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@sajhamorcha/dataconnect';

const dataConnect = getDataConnect(connectorConfig);
```

## Connecting to the local Emulator
By default, the connector will connect to the production service.

To connect to the emulator, you can use the following code.
You can also follow the emulator instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#instrument-clients).

```typescript
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@sajhamorcha/dataconnect';

const dataConnect = getDataConnect(connectorConfig);
connectDataConnectEmulator(dataConnect, 'localhost', 9399);
```

After it's initialized, you can call your Data Connect [queries](#queries) and [mutations](#mutations) from your generated SDK.

# Queries

There are two ways to execute a Data Connect Query using the generated Web SDK:
- Using a Query Reference function, which returns a `QueryRef`
  - The `QueryRef` can be used as an argument to `executeQuery()`, which will execute the Query and return a `QueryPromise`
- Using an action shortcut function, which returns a `QueryPromise`
  - Calling the action shortcut function will execute the Query and return a `QueryPromise`

The following is true for both the action shortcut function and the `QueryRef` function:
- The `QueryPromise` returned will resolve to the result of the Query once it has finished executing
- If the Query accepts arguments, both the action shortcut function and the `QueryRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Query
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `example` connector's generated functions to execute each query. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-queries).

## ListMemberApplications
You can execute the `ListMemberApplications` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect/index.d.ts](./index.d.ts):
```typescript
listMemberApplications(options?: ExecuteQueryOptions): QueryPromise<ListMemberApplicationsData, undefined>;

interface ListMemberApplicationsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListMemberApplicationsData, undefined>;
}
export const listMemberApplicationsRef: ListMemberApplicationsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listMemberApplications(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListMemberApplicationsData, undefined>;

interface ListMemberApplicationsRef {
  ...
  (dc: DataConnect): QueryRef<ListMemberApplicationsData, undefined>;
}
export const listMemberApplicationsRef: ListMemberApplicationsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listMemberApplicationsRef:
```typescript
const name = listMemberApplicationsRef.operationName;
console.log(name);
```

### Variables
The `ListMemberApplications` query has no variables.
### Return Type
Recall that executing the `ListMemberApplications` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListMemberApplicationsData`, which is defined in [dataconnect/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListMemberApplications`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listMemberApplications } from '@sajhamorcha/dataconnect';


// Call the `listMemberApplications()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listMemberApplications();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listMemberApplications(dataConnect);

console.log(data.memberApplications);

// Or, you can use the `Promise` API.
listMemberApplications().then((response) => {
  const data = response.data;
  console.log(data.memberApplications);
});
```

### Using `ListMemberApplications`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listMemberApplicationsRef } from '@sajhamorcha/dataconnect';


// Call the `listMemberApplicationsRef()` function to get a reference to the query.
const ref = listMemberApplicationsRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listMemberApplicationsRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.memberApplications);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.memberApplications);
});
```

# Mutations

There are two ways to execute a Data Connect Mutation using the generated Web SDK:
- Using a Mutation Reference function, which returns a `MutationRef`
  - The `MutationRef` can be used as an argument to `executeMutation()`, which will execute the Mutation and return a `MutationPromise`
- Using an action shortcut function, which returns a `MutationPromise`
  - Calling the action shortcut function will execute the Mutation and return a `MutationPromise`

The following is true for both the action shortcut function and the `MutationRef` function:
- The `MutationPromise` returned will resolve to the result of the Mutation once it has finished executing
- If the Mutation accepts arguments, both the action shortcut function and the `MutationRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Mutation
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `example` connector's generated functions to execute each mutation. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-mutations).

## CreateMemberApplication
You can execute the `CreateMemberApplication` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect/index.d.ts](./index.d.ts):
```typescript
createMemberApplication(vars: CreateMemberApplicationVariables): MutationPromise<CreateMemberApplicationData, CreateMemberApplicationVariables>;

interface CreateMemberApplicationRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateMemberApplicationVariables): MutationRef<CreateMemberApplicationData, CreateMemberApplicationVariables>;
}
export const createMemberApplicationRef: CreateMemberApplicationRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createMemberApplication(dc: DataConnect, vars: CreateMemberApplicationVariables): MutationPromise<CreateMemberApplicationData, CreateMemberApplicationVariables>;

interface CreateMemberApplicationRef {
  ...
  (dc: DataConnect, vars: CreateMemberApplicationVariables): MutationRef<CreateMemberApplicationData, CreateMemberApplicationVariables>;
}
export const createMemberApplicationRef: CreateMemberApplicationRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createMemberApplicationRef:
```typescript
const name = createMemberApplicationRef.operationName;
console.log(name);
```

### Variables
The `CreateMemberApplication` mutation requires an argument of type `CreateMemberApplicationVariables`, which is defined in [dataconnect/index.d.ts](./index.d.ts). It has the following fields:

```typescript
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
```
### Return Type
Recall that executing the `CreateMemberApplication` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateMemberApplicationData`, which is defined in [dataconnect/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateMemberApplicationData {
  memberApplication_insert: MemberApplication_Key;
}
```
### Using `CreateMemberApplication`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createMemberApplication, CreateMemberApplicationVariables } from '@sajhamorcha/dataconnect';

// The `CreateMemberApplication` mutation requires an argument of type `CreateMemberApplicationVariables`:
const createMemberApplicationVars: CreateMemberApplicationVariables = {
  memberId: ..., 
  fullName: ..., 
  parentName: ..., 
  gender: ..., 
  dateOfBirth: ..., 
  age: ..., // optional
  mobile: ..., 
  state: ..., 
  district: ..., 
  lokSabha: ..., // optional
  assembly: ..., // optional
  address: ..., 
  community: ..., // optional
  occupation: ..., // optional
  className: ..., // optional
  wardNumber: ..., // optional
  localBody: ..., // optional
  education: ..., // optional
  aadhaar: ..., // optional
  voterId: ..., // optional
  politicalAffiliation: ..., // optional
  socialWork: ..., // optional
  applicationDate: ..., // optional
  place: ..., // optional
  photoDataUrl: ..., 
  signatureDataUrl: ..., 
};

// Call the `createMemberApplication()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createMemberApplication(createMemberApplicationVars);
// Variables can be defined inline as well.
const { data } = await createMemberApplication({ memberId: ..., fullName: ..., parentName: ..., gender: ..., dateOfBirth: ..., age: ..., mobile: ..., state: ..., district: ..., lokSabha: ..., assembly: ..., address: ..., community: ..., occupation: ..., className: ..., wardNumber: ..., localBody: ..., education: ..., aadhaar: ..., voterId: ..., politicalAffiliation: ..., socialWork: ..., applicationDate: ..., place: ..., photoDataUrl: ..., signatureDataUrl: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createMemberApplication(dataConnect, createMemberApplicationVars);

console.log(data.memberApplication_insert);

// Or, you can use the `Promise` API.
createMemberApplication(createMemberApplicationVars).then((response) => {
  const data = response.data;
  console.log(data.memberApplication_insert);
});
```

### Using `CreateMemberApplication`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createMemberApplicationRef, CreateMemberApplicationVariables } from '@sajhamorcha/dataconnect';

// The `CreateMemberApplication` mutation requires an argument of type `CreateMemberApplicationVariables`:
const createMemberApplicationVars: CreateMemberApplicationVariables = {
  memberId: ..., 
  fullName: ..., 
  parentName: ..., 
  gender: ..., 
  dateOfBirth: ..., 
  age: ..., // optional
  mobile: ..., 
  state: ..., 
  district: ..., 
  lokSabha: ..., // optional
  assembly: ..., // optional
  address: ..., 
  community: ..., // optional
  occupation: ..., // optional
  className: ..., // optional
  wardNumber: ..., // optional
  localBody: ..., // optional
  education: ..., // optional
  aadhaar: ..., // optional
  voterId: ..., // optional
  politicalAffiliation: ..., // optional
  socialWork: ..., // optional
  applicationDate: ..., // optional
  place: ..., // optional
  photoDataUrl: ..., 
  signatureDataUrl: ..., 
};

// Call the `createMemberApplicationRef()` function to get a reference to the mutation.
const ref = createMemberApplicationRef(createMemberApplicationVars);
// Variables can be defined inline as well.
const ref = createMemberApplicationRef({ memberId: ..., fullName: ..., parentName: ..., gender: ..., dateOfBirth: ..., age: ..., mobile: ..., state: ..., district: ..., lokSabha: ..., assembly: ..., address: ..., community: ..., occupation: ..., className: ..., wardNumber: ..., localBody: ..., education: ..., aadhaar: ..., voterId: ..., politicalAffiliation: ..., socialWork: ..., applicationDate: ..., place: ..., photoDataUrl: ..., signatureDataUrl: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createMemberApplicationRef(dataConnect, createMemberApplicationVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.memberApplication_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.memberApplication_insert);
});
```

