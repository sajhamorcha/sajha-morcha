import { initializeApp } from "firebase/app";
import { getDataConnect } from "firebase/data-connect";
import {
  connectorConfig,
  createMemberApplication
} from "@sajhamorcha/dataconnect";

const app = initializeApp({
  apiKey: "AIzaSyCS7vefeziP8ClNu3PuZC4cbynqNVMBV-E",
  authDomain: "sajha-morcha.firebaseapp.com",
  projectId: "sajha-morcha",
  storageBucket: "sajha-morcha.firebasestorage.app",
  messagingSenderId: "877045345739",
  appId: "1:877045345739:web:187059d601d5568e92da4e"
});

const dataConnect = getDataConnect(connectorConfig);

window.submitMemberApplication = async function submitMemberApplication(variables) {
  await createMemberApplication(dataConnect, variables);
};
