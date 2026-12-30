const { queryRef, executeQuery, validateArgsWithOptions, mutationRef, executeMutation, validateArgs } = require('firebase/data-connect');

const connectorConfig = {
  connector: 'example',
  service: 'sajha-morcha-main',
  location: 'us-east4'
};
exports.connectorConfig = connectorConfig;

const createMemberApplicationRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateMemberApplication', inputVars);
}
createMemberApplicationRef.operationName = 'CreateMemberApplication';
exports.createMemberApplicationRef = createMemberApplicationRef;

exports.createMemberApplication = function createMemberApplication(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(createMemberApplicationRef(dcInstance, inputVars));
}
;

const listMemberApplicationsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListMemberApplications');
}
listMemberApplicationsRef.operationName = 'ListMemberApplications';
exports.listMemberApplicationsRef = listMemberApplicationsRef;

exports.listMemberApplications = function listMemberApplications(dcOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(listMemberApplicationsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;
