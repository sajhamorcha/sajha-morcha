(() => {
  // node_modules/@firebase/util/dist/postinstall.mjs
  var getDefaultsFromPostinstall = () => void 0;

  // node_modules/@firebase/util/dist/index.esm.js
  var stringToByteArray$1 = function(str) {
    const out = [];
    let p = 0;
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 128) {
        out[p++] = c;
      } else if (c < 2048) {
        out[p++] = c >> 6 | 192;
        out[p++] = c & 63 | 128;
      } else if ((c & 64512) === 55296 && i + 1 < str.length && (str.charCodeAt(i + 1) & 64512) === 56320) {
        c = 65536 + ((c & 1023) << 10) + (str.charCodeAt(++i) & 1023);
        out[p++] = c >> 18 | 240;
        out[p++] = c >> 12 & 63 | 128;
        out[p++] = c >> 6 & 63 | 128;
        out[p++] = c & 63 | 128;
      } else {
        out[p++] = c >> 12 | 224;
        out[p++] = c >> 6 & 63 | 128;
        out[p++] = c & 63 | 128;
      }
    }
    return out;
  };
  var byteArrayToString = function(bytes) {
    const out = [];
    let pos = 0, c = 0;
    while (pos < bytes.length) {
      const c1 = bytes[pos++];
      if (c1 < 128) {
        out[c++] = String.fromCharCode(c1);
      } else if (c1 > 191 && c1 < 224) {
        const c2 = bytes[pos++];
        out[c++] = String.fromCharCode((c1 & 31) << 6 | c2 & 63);
      } else if (c1 > 239 && c1 < 365) {
        const c2 = bytes[pos++];
        const c3 = bytes[pos++];
        const c4 = bytes[pos++];
        const u = ((c1 & 7) << 18 | (c2 & 63) << 12 | (c3 & 63) << 6 | c4 & 63) - 65536;
        out[c++] = String.fromCharCode(55296 + (u >> 10));
        out[c++] = String.fromCharCode(56320 + (u & 1023));
      } else {
        const c2 = bytes[pos++];
        const c3 = bytes[pos++];
        out[c++] = String.fromCharCode((c1 & 15) << 12 | (c2 & 63) << 6 | c3 & 63);
      }
    }
    return out.join("");
  };
  var base64 = {
    /**
     * Maps bytes to characters.
     */
    byteToCharMap_: null,
    /**
     * Maps characters to bytes.
     */
    charToByteMap_: null,
    /**
     * Maps bytes to websafe characters.
     * @private
     */
    byteToCharMapWebSafe_: null,
    /**
     * Maps websafe characters to bytes.
     * @private
     */
    charToByteMapWebSafe_: null,
    /**
     * Our default alphabet, shared between
     * ENCODED_VALS and ENCODED_VALS_WEBSAFE
     */
    ENCODED_VALS_BASE: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
    /**
     * Our default alphabet. Value 64 (=) is special; it means "nothing."
     */
    get ENCODED_VALS() {
      return this.ENCODED_VALS_BASE + "+/=";
    },
    /**
     * Our websafe alphabet.
     */
    get ENCODED_VALS_WEBSAFE() {
      return this.ENCODED_VALS_BASE + "-_.";
    },
    /**
     * Whether this browser supports the atob and btoa functions. This extension
     * started at Mozilla but is now implemented by many browsers. We use the
     * ASSUME_* variables to avoid pulling in the full useragent detection library
     * but still allowing the standard per-browser compilations.
     *
     */
    HAS_NATIVE_SUPPORT: typeof atob === "function",
    /**
     * Base64-encode an array of bytes.
     *
     * @param input An array of bytes (numbers with
     *     value in [0, 255]) to encode.
     * @param webSafe Boolean indicating we should use the
     *     alternative alphabet.
     * @return The base64 encoded string.
     */
    encodeByteArray(input, webSafe) {
      if (!Array.isArray(input)) {
        throw Error("encodeByteArray takes an array as a parameter");
      }
      this.init_();
      const byteToCharMap = webSafe ? this.byteToCharMapWebSafe_ : this.byteToCharMap_;
      const output = [];
      for (let i = 0; i < input.length; i += 3) {
        const byte1 = input[i];
        const haveByte2 = i + 1 < input.length;
        const byte2 = haveByte2 ? input[i + 1] : 0;
        const haveByte3 = i + 2 < input.length;
        const byte3 = haveByte3 ? input[i + 2] : 0;
        const outByte1 = byte1 >> 2;
        const outByte2 = (byte1 & 3) << 4 | byte2 >> 4;
        let outByte3 = (byte2 & 15) << 2 | byte3 >> 6;
        let outByte4 = byte3 & 63;
        if (!haveByte3) {
          outByte4 = 64;
          if (!haveByte2) {
            outByte3 = 64;
          }
        }
        output.push(byteToCharMap[outByte1], byteToCharMap[outByte2], byteToCharMap[outByte3], byteToCharMap[outByte4]);
      }
      return output.join("");
    },
    /**
     * Base64-encode a string.
     *
     * @param input A string to encode.
     * @param webSafe If true, we should use the
     *     alternative alphabet.
     * @return The base64 encoded string.
     */
    encodeString(input, webSafe) {
      if (this.HAS_NATIVE_SUPPORT && !webSafe) {
        return btoa(input);
      }
      return this.encodeByteArray(stringToByteArray$1(input), webSafe);
    },
    /**
     * Base64-decode a string.
     *
     * @param input to decode.
     * @param webSafe True if we should use the
     *     alternative alphabet.
     * @return string representing the decoded value.
     */
    decodeString(input, webSafe) {
      if (this.HAS_NATIVE_SUPPORT && !webSafe) {
        return atob(input);
      }
      return byteArrayToString(this.decodeStringToByteArray(input, webSafe));
    },
    /**
     * Base64-decode a string.
     *
     * In base-64 decoding, groups of four characters are converted into three
     * bytes.  If the encoder did not apply padding, the input length may not
     * be a multiple of 4.
     *
     * In this case, the last group will have fewer than 4 characters, and
     * padding will be inferred.  If the group has one or two characters, it decodes
     * to one byte.  If the group has three characters, it decodes to two bytes.
     *
     * @param input Input to decode.
     * @param webSafe True if we should use the web-safe alphabet.
     * @return bytes representing the decoded value.
     */
    decodeStringToByteArray(input, webSafe) {
      this.init_();
      const charToByteMap = webSafe ? this.charToByteMapWebSafe_ : this.charToByteMap_;
      const output = [];
      for (let i = 0; i < input.length; ) {
        const byte1 = charToByteMap[input.charAt(i++)];
        const haveByte2 = i < input.length;
        const byte2 = haveByte2 ? charToByteMap[input.charAt(i)] : 0;
        ++i;
        const haveByte3 = i < input.length;
        const byte3 = haveByte3 ? charToByteMap[input.charAt(i)] : 64;
        ++i;
        const haveByte4 = i < input.length;
        const byte4 = haveByte4 ? charToByteMap[input.charAt(i)] : 64;
        ++i;
        if (byte1 == null || byte2 == null || byte3 == null || byte4 == null) {
          throw new DecodeBase64StringError();
        }
        const outByte1 = byte1 << 2 | byte2 >> 4;
        output.push(outByte1);
        if (byte3 !== 64) {
          const outByte2 = byte2 << 4 & 240 | byte3 >> 2;
          output.push(outByte2);
          if (byte4 !== 64) {
            const outByte3 = byte3 << 6 & 192 | byte4;
            output.push(outByte3);
          }
        }
      }
      return output;
    },
    /**
     * Lazy static initialization function. Called before
     * accessing any of the static map variables.
     * @private
     */
    init_() {
      if (!this.byteToCharMap_) {
        this.byteToCharMap_ = {};
        this.charToByteMap_ = {};
        this.byteToCharMapWebSafe_ = {};
        this.charToByteMapWebSafe_ = {};
        for (let i = 0; i < this.ENCODED_VALS.length; i++) {
          this.byteToCharMap_[i] = this.ENCODED_VALS.charAt(i);
          this.charToByteMap_[this.byteToCharMap_[i]] = i;
          this.byteToCharMapWebSafe_[i] = this.ENCODED_VALS_WEBSAFE.charAt(i);
          this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[i]] = i;
          if (i >= this.ENCODED_VALS_BASE.length) {
            this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(i)] = i;
            this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(i)] = i;
          }
        }
      }
    }
  };
  var DecodeBase64StringError = class extends Error {
    constructor() {
      super(...arguments);
      this.name = "DecodeBase64StringError";
    }
  };
  var base64Encode = function(str) {
    const utf8Bytes = stringToByteArray$1(str);
    return base64.encodeByteArray(utf8Bytes, true);
  };
  var base64urlEncodeWithoutPadding = function(str) {
    return base64Encode(str).replace(/\./g, "");
  };
  var base64Decode = function(str) {
    try {
      return base64.decodeString(str, true);
    } catch (e) {
      console.error("base64Decode failed: ", e);
    }
    return null;
  };
  function getGlobal() {
    if (typeof self !== "undefined") {
      return self;
    }
    if (typeof window !== "undefined") {
      return window;
    }
    if (typeof global !== "undefined") {
      return global;
    }
    throw new Error("Unable to locate global object.");
  }
  var getDefaultsFromGlobal = () => getGlobal().__FIREBASE_DEFAULTS__;
  var getDefaultsFromEnvVariable = () => {
    if (typeof process === "undefined" || typeof process.env === "undefined") {
      return;
    }
    const defaultsJsonString = process.env.__FIREBASE_DEFAULTS__;
    if (defaultsJsonString) {
      return JSON.parse(defaultsJsonString);
    }
  };
  var getDefaultsFromCookie = () => {
    if (typeof document === "undefined") {
      return;
    }
    let match;
    try {
      match = document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/);
    } catch (e) {
      return;
    }
    const decoded = match && base64Decode(match[1]);
    return decoded && JSON.parse(decoded);
  };
  var getDefaults = () => {
    try {
      return getDefaultsFromPostinstall() || getDefaultsFromGlobal() || getDefaultsFromEnvVariable() || getDefaultsFromCookie();
    } catch (e) {
      console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${e}`);
      return;
    }
  };
  var getDefaultAppConfig = () => getDefaults()?.config;
  var Deferred = class {
    constructor() {
      this.reject = () => {
      };
      this.resolve = () => {
      };
      this.promise = new Promise((resolve, reject) => {
        this.resolve = resolve;
        this.reject = reject;
      });
    }
    /**
     * Our API internals are not promisified and cannot because our callback APIs have subtle expectations around
     * invoking promises inline, which Promises are forbidden to do. This method accepts an optional node-style callback
     * and returns a node-style callback which will resolve or reject the Deferred's promise.
     */
    wrapCallback(callback) {
      return (error, value) => {
        if (error) {
          this.reject(error);
        } else {
          this.resolve(value);
        }
        if (typeof callback === "function") {
          this.promise.catch(() => {
          });
          if (callback.length === 1) {
            callback(error);
          } else {
            callback(error, value);
          }
        }
      };
    }
  };
  function isIndexedDBAvailable() {
    try {
      return typeof indexedDB === "object";
    } catch (e) {
      return false;
    }
  }
  function validateIndexedDBOpenable() {
    return new Promise((resolve, reject) => {
      try {
        let preExist = true;
        const DB_CHECK_NAME = "validate-browser-context-for-indexeddb-analytics-module";
        const request = self.indexedDB.open(DB_CHECK_NAME);
        request.onsuccess = () => {
          request.result.close();
          if (!preExist) {
            self.indexedDB.deleteDatabase(DB_CHECK_NAME);
          }
          resolve(true);
        };
        request.onupgradeneeded = () => {
          preExist = false;
        };
        request.onerror = () => {
          reject(request.error?.message || "");
        };
      } catch (error) {
        reject(error);
      }
    });
  }
  var ERROR_NAME = "FirebaseError";
  var FirebaseError = class _FirebaseError extends Error {
    constructor(code, message, customData) {
      super(message);
      this.code = code;
      this.customData = customData;
      this.name = ERROR_NAME;
      Object.setPrototypeOf(this, _FirebaseError.prototype);
      if (Error.captureStackTrace) {
        Error.captureStackTrace(this, ErrorFactory.prototype.create);
      }
    }
  };
  var ErrorFactory = class {
    constructor(service, serviceName, errors) {
      this.service = service;
      this.serviceName = serviceName;
      this.errors = errors;
    }
    create(code, ...data) {
      const customData = data[0] || {};
      const fullCode = `${this.service}/${code}`;
      const template = this.errors[code];
      const message = template ? replaceTemplate(template, customData) : "Error";
      const fullMessage = `${this.serviceName}: ${message} (${fullCode}).`;
      const error = new FirebaseError(fullCode, fullMessage, customData);
      return error;
    }
  };
  function replaceTemplate(template, data) {
    try {
      let ptr = 0;
      let result = "";
      while (ptr < template.length) {
        const start = template.indexOf("{$", ptr);
        if (start === -1) {
          result += template.substring(ptr);
          break;
        }
        const end = template.indexOf("}", start + 2);
        if (end === -1) {
          result += template.substring(ptr);
          break;
        }
        const key = template.substring(start + 2, end);
        const value = data[key];
        result += template.substring(ptr, start) + (value != null ? String(value) : `<${key}?>`);
        ptr = end + 1;
      }
      return result;
    } catch (e) {
      return template;
    }
  }
  function deepEqual(a, b) {
    if (a === b) {
      return true;
    }
    const aKeys = Object.keys(a);
    const bKeys = Object.keys(b);
    for (const k of aKeys) {
      if (!bKeys.includes(k)) {
        return false;
      }
      const aProp = a[k];
      const bProp = b[k];
      if (isObject(aProp) && isObject(bProp)) {
        if (!deepEqual(aProp, bProp)) {
          return false;
        }
      } else if (aProp !== bProp) {
        return false;
      }
    }
    for (const k of bKeys) {
      if (!aKeys.includes(k)) {
        return false;
      }
    }
    return true;
  }
  function isObject(thing) {
    return thing !== null && typeof thing === "object";
  }
  var MAX_VALUE_MILLIS = 4 * 60 * 60 * 1e3;
  function isCloudWorkstation(url) {
    try {
      const host = url.startsWith("http://") || url.startsWith("https://") ? new URL(url).hostname : url;
      return host.endsWith(".cloudworkstations.dev");
    } catch {
      return false;
    }
  }
  async function generateSHA256Hash(input) {
    const textEncoder = new TextEncoder();
    const data = textEncoder.encode(input);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hexHash = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
    return hexHash;
  }

  // node_modules/@firebase/component/dist/esm/index.esm.js
  var Component = class {
    /**
     *
     * @param name The public service name, e.g. app, auth, firestore, database
     * @param instanceFactory Service factory responsible for creating the public interface
     * @param type whether the service provided by the component is public or private
     */
    constructor(name4, instanceFactory, type) {
      this.name = name4;
      this.instanceFactory = instanceFactory;
      this.type = type;
      this.multipleInstances = false;
      this.serviceProps = {};
      this.instantiationMode = "LAZY";
      this.onInstanceCreated = null;
    }
    setInstantiationMode(mode) {
      this.instantiationMode = mode;
      return this;
    }
    setMultipleInstances(multipleInstances) {
      this.multipleInstances = multipleInstances;
      return this;
    }
    setServiceProps(props) {
      this.serviceProps = props;
      return this;
    }
    setInstanceCreatedCallback(callback) {
      this.onInstanceCreated = callback;
      return this;
    }
  };
  var DEFAULT_ENTRY_NAME = "[DEFAULT]";
  var Provider = class {
    constructor(name4, container) {
      this.name = name4;
      this.container = container;
      this.component = null;
      this.instances = /* @__PURE__ */ new Map();
      this.instancesDeferred = /* @__PURE__ */ new Map();
      this.instancesOptions = /* @__PURE__ */ new Map();
      this.onInitCallbacks = /* @__PURE__ */ new Map();
    }
    /**
     * @param identifier A provider can provide multiple instances of a service
     * if this.component.multipleInstances is true.
     */
    get(identifier) {
      const normalizedIdentifier = this.normalizeInstanceIdentifier(identifier);
      if (!this.instancesDeferred.has(normalizedIdentifier)) {
        const deferred = new Deferred();
        this.instancesDeferred.set(normalizedIdentifier, deferred);
        if (this.isInitialized(normalizedIdentifier) || this.shouldAutoInitialize()) {
          try {
            const instance = this.getOrInitializeService({
              instanceIdentifier: normalizedIdentifier
            });
            if (instance) {
              deferred.resolve(instance);
            }
          } catch (e) {
          }
        }
      }
      return this.instancesDeferred.get(normalizedIdentifier).promise;
    }
    getImmediate(options) {
      const normalizedIdentifier = this.normalizeInstanceIdentifier(options?.identifier);
      const optional = options?.optional ?? false;
      if (this.isInitialized(normalizedIdentifier) || this.shouldAutoInitialize()) {
        try {
          return this.getOrInitializeService({
            instanceIdentifier: normalizedIdentifier
          });
        } catch (e) {
          if (optional) {
            return null;
          } else {
            throw e;
          }
        }
      } else {
        if (optional) {
          return null;
        } else {
          throw Error(`Service ${this.name} is not available`);
        }
      }
    }
    getComponent() {
      return this.component;
    }
    setComponent(component) {
      if (component.name !== this.name) {
        throw Error(`Mismatching Component ${component.name} for Provider ${this.name}.`);
      }
      if (this.component) {
        throw Error(`Component for ${this.name} has already been provided`);
      }
      this.component = component;
      if (!this.shouldAutoInitialize()) {
        return;
      }
      if (isComponentEager(component)) {
        try {
          this.getOrInitializeService({ instanceIdentifier: DEFAULT_ENTRY_NAME });
        } catch (e) {
        }
      }
      for (const [instanceIdentifier, instanceDeferred] of this.instancesDeferred.entries()) {
        const normalizedIdentifier = this.normalizeInstanceIdentifier(instanceIdentifier);
        try {
          const instance = this.getOrInitializeService({
            instanceIdentifier: normalizedIdentifier
          });
          instanceDeferred.resolve(instance);
        } catch (e) {
        }
      }
    }
    clearInstance(identifier = DEFAULT_ENTRY_NAME) {
      this.instancesDeferred.delete(identifier);
      this.instancesOptions.delete(identifier);
      this.instances.delete(identifier);
    }
    // app.delete() will call this method on every provider to delete the services
    // TODO: should we mark the provider as deleted?
    async delete() {
      const services = Array.from(this.instances.values());
      await Promise.all([
        ...services.filter((service) => "INTERNAL" in service).map((service) => service.INTERNAL.delete()),
        ...services.filter((service) => "_delete" in service).map((service) => service._delete())
      ]);
    }
    isComponentSet() {
      return this.component != null;
    }
    isInitialized(identifier = DEFAULT_ENTRY_NAME) {
      return this.instances.has(identifier);
    }
    getOptions(identifier = DEFAULT_ENTRY_NAME) {
      return this.instancesOptions.get(identifier) || {};
    }
    initialize(opts = {}) {
      const { options = {} } = opts;
      const normalizedIdentifier = this.normalizeInstanceIdentifier(opts.instanceIdentifier);
      if (this.isInitialized(normalizedIdentifier)) {
        throw Error(`${this.name}(${normalizedIdentifier}) has already been initialized`);
      }
      if (!this.isComponentSet()) {
        throw Error(`Component ${this.name} has not been registered yet`);
      }
      const instance = this.getOrInitializeService({
        instanceIdentifier: normalizedIdentifier,
        options
      });
      for (const [instanceIdentifier, instanceDeferred] of this.instancesDeferred.entries()) {
        const normalizedDeferredIdentifier = this.normalizeInstanceIdentifier(instanceIdentifier);
        if (normalizedIdentifier === normalizedDeferredIdentifier) {
          instanceDeferred.resolve(instance);
        }
      }
      return instance;
    }
    /**
     *
     * @param callback - a function that will be invoked  after the provider has been initialized by calling provider.initialize().
     * The function is invoked SYNCHRONOUSLY, so it should not execute any longrunning tasks in order to not block the program.
     *
     * @param identifier An optional instance identifier
     * @returns a function to unregister the callback
     */
    onInit(callback, identifier) {
      const normalizedIdentifier = this.normalizeInstanceIdentifier(identifier);
      const existingCallbacks = this.onInitCallbacks.get(normalizedIdentifier) ?? /* @__PURE__ */ new Set();
      existingCallbacks.add(callback);
      this.onInitCallbacks.set(normalizedIdentifier, existingCallbacks);
      const existingInstance = this.instances.get(normalizedIdentifier);
      if (existingInstance) {
        callback(existingInstance, normalizedIdentifier);
      }
      return () => {
        existingCallbacks.delete(callback);
      };
    }
    /**
     * Invoke onInit callbacks synchronously
     * @param instance the service instance`
     */
    invokeOnInitCallbacks(instance, identifier) {
      const callbacks = this.onInitCallbacks.get(identifier);
      if (!callbacks) {
        return;
      }
      for (const callback of callbacks) {
        try {
          callback(instance, identifier);
        } catch {
        }
      }
    }
    getOrInitializeService({ instanceIdentifier, options = {} }) {
      let instance = this.instances.get(instanceIdentifier);
      if (!instance && this.component) {
        instance = this.component.instanceFactory(this.container, {
          instanceIdentifier: normalizeIdentifierForFactory(instanceIdentifier),
          options
        });
        this.instances.set(instanceIdentifier, instance);
        this.instancesOptions.set(instanceIdentifier, options);
        this.invokeOnInitCallbacks(instance, instanceIdentifier);
        if (this.component.onInstanceCreated) {
          try {
            this.component.onInstanceCreated(this.container, instanceIdentifier, instance);
          } catch {
          }
        }
      }
      return instance || null;
    }
    normalizeInstanceIdentifier(identifier = DEFAULT_ENTRY_NAME) {
      if (this.component) {
        return this.component.multipleInstances ? identifier : DEFAULT_ENTRY_NAME;
      } else {
        return identifier;
      }
    }
    shouldAutoInitialize() {
      return !!this.component && this.component.instantiationMode !== "EXPLICIT";
    }
  };
  function normalizeIdentifierForFactory(identifier) {
    return identifier === DEFAULT_ENTRY_NAME ? void 0 : identifier;
  }
  function isComponentEager(component) {
    return component.instantiationMode === "EAGER";
  }
  var ComponentContainer = class {
    constructor(name4) {
      this.name = name4;
      this.providers = /* @__PURE__ */ new Map();
    }
    /**
     *
     * @param component Component being added
     * @param overwrite When a component with the same name has already been registered,
     * if overwrite is true: overwrite the existing component with the new component and create a new
     * provider with the new component. It can be useful in tests where you want to use different mocks
     * for different tests.
     * if overwrite is false: throw an exception
     */
    addComponent(component) {
      const provider = this.getProvider(component.name);
      if (provider.isComponentSet()) {
        throw new Error(`Component ${component.name} has already been registered with ${this.name}`);
      }
      provider.setComponent(component);
    }
    addOrOverwriteComponent(component) {
      const provider = this.getProvider(component.name);
      if (provider.isComponentSet()) {
        this.providers.delete(component.name);
      }
      this.addComponent(component);
    }
    /**
     * getProvider provides a type safe interface where it can only be called with a field name
     * present in NameServiceMapping interface.
     *
     * Firebase SDKs providing services should extend NameServiceMapping interface to register
     * themselves.
     */
    getProvider(name4) {
      if (this.providers.has(name4)) {
        return this.providers.get(name4);
      }
      const provider = new Provider(name4, this);
      this.providers.set(name4, provider);
      return provider;
    }
    getProviders() {
      return Array.from(this.providers.values());
    }
  };

  // node_modules/@firebase/logger/dist/esm/index.esm.js
  var instances = [];
  var LogLevel;
  (function(LogLevel2) {
    LogLevel2[LogLevel2["DEBUG"] = 0] = "DEBUG";
    LogLevel2[LogLevel2["VERBOSE"] = 1] = "VERBOSE";
    LogLevel2[LogLevel2["INFO"] = 2] = "INFO";
    LogLevel2[LogLevel2["WARN"] = 3] = "WARN";
    LogLevel2[LogLevel2["ERROR"] = 4] = "ERROR";
    LogLevel2[LogLevel2["SILENT"] = 5] = "SILENT";
  })(LogLevel || (LogLevel = {}));
  var levelStringToEnum = {
    "debug": LogLevel.DEBUG,
    "verbose": LogLevel.VERBOSE,
    "info": LogLevel.INFO,
    "warn": LogLevel.WARN,
    "error": LogLevel.ERROR,
    "silent": LogLevel.SILENT
  };
  var defaultLogLevel = LogLevel.INFO;
  var ConsoleMethod = {
    [LogLevel.DEBUG]: "log",
    [LogLevel.VERBOSE]: "log",
    [LogLevel.INFO]: "info",
    [LogLevel.WARN]: "warn",
    [LogLevel.ERROR]: "error"
  };
  var defaultLogHandler = (instance, logType, ...args) => {
    if (logType < instance.logLevel) {
      return;
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const method = ConsoleMethod[logType];
    if (method) {
      console[method](`[${now}]  ${instance.name}:`, ...args);
    } else {
      throw new Error(`Attempted to log a message with an invalid logType (value: ${logType})`);
    }
  };
  var Logger = class {
    /**
     * Gives you an instance of a Logger to capture messages according to
     * Firebase's logging scheme.
     *
     * @param name The name that the logs will be associated with
     */
    constructor(name4) {
      this.name = name4;
      this._logLevel = defaultLogLevel;
      this._logHandler = defaultLogHandler;
      this._userLogHandler = null;
      instances.push(this);
    }
    get logLevel() {
      return this._logLevel;
    }
    set logLevel(val) {
      if (!(val in LogLevel)) {
        throw new TypeError(`Invalid value "${val}" assigned to \`logLevel\``);
      }
      this._logLevel = val;
    }
    // Workaround for setter/getter having to be the same type.
    setLogLevel(val) {
      this._logLevel = typeof val === "string" ? levelStringToEnum[val] : val;
    }
    get logHandler() {
      return this._logHandler;
    }
    set logHandler(val) {
      if (typeof val !== "function") {
        throw new TypeError("Value assigned to `logHandler` must be a function");
      }
      this._logHandler = val;
    }
    get userLogHandler() {
      return this._userLogHandler;
    }
    set userLogHandler(val) {
      this._userLogHandler = val;
    }
    /**
     * The functions below are all based on the `console` interface
     */
    debug(...args) {
      this._userLogHandler && this._userLogHandler(this, LogLevel.DEBUG, ...args);
      this._logHandler(this, LogLevel.DEBUG, ...args);
    }
    log(...args) {
      this._userLogHandler && this._userLogHandler(this, LogLevel.VERBOSE, ...args);
      this._logHandler(this, LogLevel.VERBOSE, ...args);
    }
    info(...args) {
      this._userLogHandler && this._userLogHandler(this, LogLevel.INFO, ...args);
      this._logHandler(this, LogLevel.INFO, ...args);
    }
    warn(...args) {
      this._userLogHandler && this._userLogHandler(this, LogLevel.WARN, ...args);
      this._logHandler(this, LogLevel.WARN, ...args);
    }
    error(...args) {
      this._userLogHandler && this._userLogHandler(this, LogLevel.ERROR, ...args);
      this._logHandler(this, LogLevel.ERROR, ...args);
    }
  };

  // node_modules/idb/build/wrap-idb-value.js
  var instanceOfAny = (object, constructors) => constructors.some((c) => object instanceof c);
  var idbProxyableTypes;
  var cursorAdvanceMethods;
  function getIdbProxyableTypes() {
    return idbProxyableTypes || (idbProxyableTypes = [
      IDBDatabase,
      IDBObjectStore,
      IDBIndex,
      IDBCursor,
      IDBTransaction
    ]);
  }
  function getCursorAdvanceMethods() {
    return cursorAdvanceMethods || (cursorAdvanceMethods = [
      IDBCursor.prototype.advance,
      IDBCursor.prototype.continue,
      IDBCursor.prototype.continuePrimaryKey
    ]);
  }
  var cursorRequestMap = /* @__PURE__ */ new WeakMap();
  var transactionDoneMap = /* @__PURE__ */ new WeakMap();
  var transactionStoreNamesMap = /* @__PURE__ */ new WeakMap();
  var transformCache = /* @__PURE__ */ new WeakMap();
  var reverseTransformCache = /* @__PURE__ */ new WeakMap();
  function promisifyRequest(request) {
    const promise = new Promise((resolve, reject) => {
      const unlisten = () => {
        request.removeEventListener("success", success);
        request.removeEventListener("error", error);
      };
      const success = () => {
        resolve(wrap(request.result));
        unlisten();
      };
      const error = () => {
        reject(request.error);
        unlisten();
      };
      request.addEventListener("success", success);
      request.addEventListener("error", error);
    });
    promise.then((value) => {
      if (value instanceof IDBCursor) {
        cursorRequestMap.set(value, request);
      }
    }).catch(() => {
    });
    reverseTransformCache.set(promise, request);
    return promise;
  }
  function cacheDonePromiseForTransaction(tx) {
    if (transactionDoneMap.has(tx))
      return;
    const done = new Promise((resolve, reject) => {
      const unlisten = () => {
        tx.removeEventListener("complete", complete);
        tx.removeEventListener("error", error);
        tx.removeEventListener("abort", error);
      };
      const complete = () => {
        resolve();
        unlisten();
      };
      const error = () => {
        reject(tx.error || new DOMException("AbortError", "AbortError"));
        unlisten();
      };
      tx.addEventListener("complete", complete);
      tx.addEventListener("error", error);
      tx.addEventListener("abort", error);
    });
    transactionDoneMap.set(tx, done);
  }
  var idbProxyTraps = {
    get(target, prop, receiver) {
      if (target instanceof IDBTransaction) {
        if (prop === "done")
          return transactionDoneMap.get(target);
        if (prop === "objectStoreNames") {
          return target.objectStoreNames || transactionStoreNamesMap.get(target);
        }
        if (prop === "store") {
          return receiver.objectStoreNames[1] ? void 0 : receiver.objectStore(receiver.objectStoreNames[0]);
        }
      }
      return wrap(target[prop]);
    },
    set(target, prop, value) {
      target[prop] = value;
      return true;
    },
    has(target, prop) {
      if (target instanceof IDBTransaction && (prop === "done" || prop === "store")) {
        return true;
      }
      return prop in target;
    }
  };
  function replaceTraps(callback) {
    idbProxyTraps = callback(idbProxyTraps);
  }
  function wrapFunction(func) {
    if (func === IDBDatabase.prototype.transaction && !("objectStoreNames" in IDBTransaction.prototype)) {
      return function(storeNames, ...args) {
        const tx = func.call(unwrap(this), storeNames, ...args);
        transactionStoreNamesMap.set(tx, storeNames.sort ? storeNames.sort() : [storeNames]);
        return wrap(tx);
      };
    }
    if (getCursorAdvanceMethods().includes(func)) {
      return function(...args) {
        func.apply(unwrap(this), args);
        return wrap(cursorRequestMap.get(this));
      };
    }
    return function(...args) {
      return wrap(func.apply(unwrap(this), args));
    };
  }
  function transformCachableValue(value) {
    if (typeof value === "function")
      return wrapFunction(value);
    if (value instanceof IDBTransaction)
      cacheDonePromiseForTransaction(value);
    if (instanceOfAny(value, getIdbProxyableTypes()))
      return new Proxy(value, idbProxyTraps);
    return value;
  }
  function wrap(value) {
    if (value instanceof IDBRequest)
      return promisifyRequest(value);
    if (transformCache.has(value))
      return transformCache.get(value);
    const newValue = transformCachableValue(value);
    if (newValue !== value) {
      transformCache.set(value, newValue);
      reverseTransformCache.set(newValue, value);
    }
    return newValue;
  }
  var unwrap = (value) => reverseTransformCache.get(value);

  // node_modules/idb/build/index.js
  function openDB(name4, version4, { blocked, upgrade, blocking, terminated } = {}) {
    const request = indexedDB.open(name4, version4);
    const openPromise = wrap(request);
    if (upgrade) {
      request.addEventListener("upgradeneeded", (event) => {
        upgrade(wrap(request.result), event.oldVersion, event.newVersion, wrap(request.transaction), event);
      });
    }
    if (blocked) {
      request.addEventListener("blocked", (event) => blocked(
        // Casting due to https://github.com/microsoft/TypeScript-DOM-lib-generator/pull/1405
        event.oldVersion,
        event.newVersion,
        event
      ));
    }
    openPromise.then((db) => {
      if (terminated)
        db.addEventListener("close", () => terminated());
      if (blocking) {
        db.addEventListener("versionchange", (event) => blocking(event.oldVersion, event.newVersion, event));
      }
    }).catch(() => {
    });
    return openPromise;
  }
  var readMethods = ["get", "getKey", "getAll", "getAllKeys", "count"];
  var writeMethods = ["put", "add", "delete", "clear"];
  var cachedMethods = /* @__PURE__ */ new Map();
  function getMethod(target, prop) {
    if (!(target instanceof IDBDatabase && !(prop in target) && typeof prop === "string")) {
      return;
    }
    if (cachedMethods.get(prop))
      return cachedMethods.get(prop);
    const targetFuncName = prop.replace(/FromIndex$/, "");
    const useIndex = prop !== targetFuncName;
    const isWrite = writeMethods.includes(targetFuncName);
    if (
      // Bail if the target doesn't exist on the target. Eg, getAll isn't in Edge.
      !(targetFuncName in (useIndex ? IDBIndex : IDBObjectStore).prototype) || !(isWrite || readMethods.includes(targetFuncName))
    ) {
      return;
    }
    const method = async function(storeName, ...args) {
      const tx = this.transaction(storeName, isWrite ? "readwrite" : "readonly");
      let target2 = tx.store;
      if (useIndex)
        target2 = target2.index(args.shift());
      return (await Promise.all([
        target2[targetFuncName](...args),
        isWrite && tx.done
      ]))[0];
    };
    cachedMethods.set(prop, method);
    return method;
  }
  replaceTraps((oldTraps) => ({
    ...oldTraps,
    get: (target, prop, receiver) => getMethod(target, prop) || oldTraps.get(target, prop, receiver),
    has: (target, prop) => !!getMethod(target, prop) || oldTraps.has(target, prop)
  }));

  // node_modules/@firebase/app/dist/esm/index.esm.js
  var PlatformLoggerServiceImpl = class {
    constructor(container) {
      this.container = container;
    }
    // In initial implementation, this will be called by installations on
    // auth token refresh, and installations will send this string.
    getPlatformInfoString() {
      const providers = this.container.getProviders();
      return providers.map((provider) => {
        if (isVersionServiceProvider(provider)) {
          const service = provider.getImmediate();
          return `${service.library}/${service.version}`;
        } else {
          return null;
        }
      }).filter((logString) => logString).join(" ");
    }
  };
  function isVersionServiceProvider(provider) {
    const component = provider.getComponent();
    return component?.type === "VERSION";
  }
  var name$q = "@firebase/app";
  var version$1 = "0.16.2";
  var logger = new Logger("@firebase/app");
  var name$p = "@firebase/app-compat";
  var name$o = "@firebase/analytics-compat";
  var name$n = "@firebase/analytics";
  var name$m = "@firebase/app-check-compat";
  var name$l = "@firebase/app-check";
  var name$k = "@firebase/auth";
  var name$j = "@firebase/auth-compat";
  var name$i = "@firebase/database";
  var name$h = "@firebase/data-connect";
  var name$g = "@firebase/database-compat";
  var name$f = "@firebase/functions";
  var name$e = "@firebase/functions-compat";
  var name$d = "@firebase/installations";
  var name$c = "@firebase/installations-compat";
  var name$b = "@firebase/messaging";
  var name$a = "@firebase/messaging-compat";
  var name$9 = "@firebase/performance";
  var name$8 = "@firebase/performance-compat";
  var name$7 = "@firebase/remote-config";
  var name$6 = "@firebase/remote-config-compat";
  var name$5 = "@firebase/storage";
  var name$4 = "@firebase/storage-compat";
  var name$3 = "@firebase/firestore";
  var name$2 = "@firebase/ai";
  var name$1 = "@firebase/firestore-compat";
  var name = "firebase";
  var version = "12.19.0";
  var DEFAULT_ENTRY_NAME2 = "[DEFAULT]";
  var PLATFORM_LOG_STRING = {
    [name$q]: "fire-core",
    [name$p]: "fire-core-compat",
    [name$n]: "fire-analytics",
    [name$o]: "fire-analytics-compat",
    [name$l]: "fire-app-check",
    [name$m]: "fire-app-check-compat",
    [name$k]: "fire-auth",
    [name$j]: "fire-auth-compat",
    [name$i]: "fire-rtdb",
    [name$h]: "fire-data-connect",
    [name$g]: "fire-rtdb-compat",
    [name$f]: "fire-fn",
    [name$e]: "fire-fn-compat",
    [name$d]: "fire-iid",
    [name$c]: "fire-iid-compat",
    [name$b]: "fire-fcm",
    [name$a]: "fire-fcm-compat",
    [name$9]: "fire-perf",
    [name$8]: "fire-perf-compat",
    [name$7]: "fire-rc",
    [name$6]: "fire-rc-compat",
    [name$5]: "fire-gcs",
    [name$4]: "fire-gcs-compat",
    [name$3]: "fire-fst",
    [name$1]: "fire-fst-compat",
    [name$2]: "fire-vertex",
    "fire-js": "fire-js",
    // Platform identifier for JS SDK.
    [name]: "fire-js-all"
  };
  var _apps = /* @__PURE__ */ new Map();
  var _serverApps = /* @__PURE__ */ new Map();
  var _components = /* @__PURE__ */ new Map();
  function _addComponent(app2, component) {
    try {
      app2.container.addComponent(component);
    } catch (e) {
      logger.debug(`Component ${component.name} failed to register with FirebaseApp ${app2.name}`, e);
    }
  }
  function _registerComponent(component) {
    const componentName = component.name;
    if (_components.has(componentName)) {
      logger.debug(`There were multiple attempts to register component ${componentName}.`);
      return false;
    }
    _components.set(componentName, component);
    for (const app2 of _apps.values()) {
      _addComponent(app2, component);
    }
    for (const serverApp of _serverApps.values()) {
      _addComponent(serverApp, component);
    }
    return true;
  }
  function _getProvider(app2, name4) {
    const heartbeatController = app2.container.getProvider("heartbeat").getImmediate({ optional: true });
    if (heartbeatController) {
      void heartbeatController.triggerHeartbeat();
    }
    return app2.container.getProvider(name4);
  }
  function _removeServiceInstance(app2, name4, instanceIdentifier = DEFAULT_ENTRY_NAME2) {
    _getProvider(app2, name4).clearInstance(instanceIdentifier);
  }
  function _isFirebaseServerApp(obj) {
    if (obj === null || obj === void 0) {
      return false;
    }
    return obj.settings !== void 0;
  }
  var ERRORS = {
    [
      "no-app"
      /* AppError.NO_APP */
    ]: "No Firebase App '{$appName}' has been created - call initializeApp() first",
    [
      "bad-app-name"
      /* AppError.BAD_APP_NAME */
    ]: "Illegal App name: '{$appName}'",
    [
      "duplicate-app"
      /* AppError.DUPLICATE_APP */
    ]: "Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.",
    [
      "app-deleted"
      /* AppError.APP_DELETED */
    ]: "Firebase App named '{$appName}' already deleted",
    [
      "server-app-deleted"
      /* AppError.SERVER_APP_DELETED */
    ]: "Firebase Server App has been deleted",
    [
      "no-options"
      /* AppError.NO_OPTIONS */
    ]: "Need to provide options, when not being deployed to hosting via source.",
    [
      "invalid-app-argument"
      /* AppError.INVALID_APP_ARGUMENT */
    ]: "firebase.{$appName}() takes either no argument or a Firebase App instance.",
    [
      "invalid-log-argument"
      /* AppError.INVALID_LOG_ARGUMENT */
    ]: "First argument to `onLog` must be null or a function.",
    [
      "idb-open"
      /* AppError.IDB_OPEN */
    ]: "Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.",
    [
      "idb-get"
      /* AppError.IDB_GET */
    ]: "Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.",
    [
      "idb-set"
      /* AppError.IDB_WRITE */
    ]: "Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.",
    [
      "idb-delete"
      /* AppError.IDB_DELETE */
    ]: "Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.",
    [
      "finalization-registry-not-supported"
      /* AppError.FINALIZATION_REGISTRY_NOT_SUPPORTED */
    ]: "FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.",
    [
      "invalid-server-app-environment"
      /* AppError.INVALID_SERVER_APP_ENVIRONMENT */
    ]: "FirebaseServerApp is not for use in browser environments."
  };
  var ERROR_FACTORY = new ErrorFactory("app", "Firebase", ERRORS);
  var FirebaseAppImpl = class {
    constructor(options, config, container) {
      this._isDeleted = false;
      this._options = { ...options };
      this._config = { ...config };
      this._name = config.name;
      this._automaticDataCollectionEnabled = config.automaticDataCollectionEnabled;
      this._container = container;
      this.container.addComponent(new Component(
        "app",
        () => this,
        "PUBLIC"
        /* ComponentType.PUBLIC */
      ));
    }
    get automaticDataCollectionEnabled() {
      this.checkDestroyed();
      return this._automaticDataCollectionEnabled;
    }
    set automaticDataCollectionEnabled(val) {
      this.checkDestroyed();
      this._automaticDataCollectionEnabled = val;
    }
    get name() {
      this.checkDestroyed();
      return this._name;
    }
    get options() {
      this.checkDestroyed();
      return this._options;
    }
    get config() {
      this.checkDestroyed();
      return this._config;
    }
    get container() {
      return this._container;
    }
    get isDeleted() {
      return this._isDeleted;
    }
    set isDeleted(val) {
      this._isDeleted = val;
    }
    /**
     * This function will throw an Error if the App has already been deleted -
     * use before performing API actions on the App.
     */
    checkDestroyed() {
      if (this.isDeleted) {
        throw ERROR_FACTORY.create("app-deleted", { appName: this._name });
      }
    }
  };
  var SDK_VERSION = version;
  function initializeApp(_options, rawConfig = {}) {
    let options = _options;
    if (typeof rawConfig !== "object") {
      const name5 = rawConfig;
      rawConfig = { name: name5 };
    }
    const config = {
      name: DEFAULT_ENTRY_NAME2,
      automaticDataCollectionEnabled: true,
      ...rawConfig
    };
    const name4 = config.name;
    if (typeof name4 !== "string" || !name4) {
      throw ERROR_FACTORY.create("bad-app-name", {
        appName: String(name4)
      });
    }
    options || (options = getDefaultAppConfig());
    if (!options) {
      throw ERROR_FACTORY.create(
        "no-options"
        /* AppError.NO_OPTIONS */
      );
    }
    const existingApp = _apps.get(name4);
    if (existingApp) {
      if (!deepEqual(options, existingApp.options)) {
        throw ERROR_FACTORY.create("duplicate-app", {
          appName: name4,
          mismatchedParam: "options",
          oldValue: JSON.stringify(existingApp.options),
          newValue: JSON.stringify(options)
        });
      } else if (!deepEqual(config, existingApp.config)) {
        throw ERROR_FACTORY.create("duplicate-app", {
          appName: name4,
          mismatchedParam: "config",
          oldValue: JSON.stringify(existingApp.config),
          newValue: JSON.stringify(config)
        });
      } else {
        return existingApp;
      }
    }
    const container = new ComponentContainer(name4);
    for (const component of _components.values()) {
      container.addComponent(component);
    }
    const newApp = new FirebaseAppImpl(options, config, container);
    _apps.set(name4, newApp);
    return newApp;
  }
  function getApp(name4 = DEFAULT_ENTRY_NAME2) {
    const app2 = _apps.get(name4);
    if (!app2 && name4 === DEFAULT_ENTRY_NAME2 && getDefaultAppConfig()) {
      return initializeApp();
    }
    if (!app2) {
      throw ERROR_FACTORY.create("no-app", { appName: name4 });
    }
    return app2;
  }
  function registerVersion(libraryKeyOrName, version4, variant) {
    let library = PLATFORM_LOG_STRING[libraryKeyOrName] ?? libraryKeyOrName;
    if (variant) {
      library += `-${variant}`;
    }
    const libraryMismatch = library.match(/\s|\//);
    const versionMismatch = version4.match(/\s|\//);
    if (libraryMismatch || versionMismatch) {
      const warning = [
        `Unable to register library "${library}" with version "${version4}":`
      ];
      if (libraryMismatch) {
        warning.push(`library name "${library}" contains illegal characters (whitespace or "/")`);
      }
      if (libraryMismatch && versionMismatch) {
        warning.push("and");
      }
      if (versionMismatch) {
        warning.push(`version name "${version4}" contains illegal characters (whitespace or "/")`);
      }
      logger.warn(warning.join(" "));
      return;
    }
    _registerComponent(new Component(
      `${library}-version`,
      () => ({ library, version: version4 }),
      "VERSION"
      /* ComponentType.VERSION */
    ));
  }
  var DB_NAME = "firebase-heartbeat-database";
  var DB_VERSION = 1;
  var STORE_NAME = "firebase-heartbeat-store";
  var dbPromise = null;
  function getDbPromise() {
    if (!dbPromise) {
      dbPromise = openDB(DB_NAME, DB_VERSION, {
        upgrade: (db, oldVersion) => {
          switch (oldVersion) {
            case 0:
              try {
                db.createObjectStore(STORE_NAME);
              } catch (e) {
                console.warn(e);
              }
          }
        }
      }).catch((e) => {
        throw ERROR_FACTORY.create("idb-open", {
          originalErrorMessage: e.message
        });
      });
    }
    return dbPromise;
  }
  async function readHeartbeatsFromIndexedDB(app2) {
    try {
      const db = await getDbPromise();
      const tx = db.transaction(STORE_NAME);
      const result = await tx.objectStore(STORE_NAME).get(computeKey(app2));
      await tx.done;
      return result;
    } catch (e) {
      if (e instanceof FirebaseError) {
        logger.warn(e.message);
      } else {
        const idbGetError = ERROR_FACTORY.create("idb-get", {
          originalErrorMessage: e?.message
        });
        logger.warn(idbGetError.message);
      }
    }
  }
  async function writeHeartbeatsToIndexedDB(app2, heartbeatObject) {
    try {
      const db = await getDbPromise();
      const tx = db.transaction(STORE_NAME, "readwrite");
      const objectStore = tx.objectStore(STORE_NAME);
      await objectStore.put(heartbeatObject, computeKey(app2));
      await tx.done;
    } catch (e) {
      if (e instanceof FirebaseError) {
        logger.warn(e.message);
      } else {
        const idbGetError = ERROR_FACTORY.create("idb-set", {
          originalErrorMessage: e?.message
        });
        logger.warn(idbGetError.message);
      }
    }
  }
  function computeKey(app2) {
    return `${app2.name}!${app2.options.appId}`;
  }
  var MAX_HEADER_BYTES = 1024;
  var MAX_NUM_STORED_HEARTBEATS = 30;
  var HeartbeatServiceImpl = class {
    constructor(container) {
      this.container = container;
      this._heartbeatsCache = null;
      const app2 = this.container.getProvider("app").getImmediate();
      this._storage = new HeartbeatStorageImpl(app2);
      this._heartbeatsCachePromise = this._storage.read().then((result) => {
        this._heartbeatsCache = result;
        return result;
      });
    }
    /**
     * Called to report a heartbeat. The function will generate
     * a HeartbeatsByUserAgent object, update heartbeatsCache, and persist it
     * to IndexedDB.
     * Note that we only store one heartbeat per day. So if a heartbeat for today is
     * already logged, subsequent calls to this function in the same day will be ignored.
     */
    async triggerHeartbeat() {
      try {
        const platformLogger = this.container.getProvider("platform-logger").getImmediate();
        const agent = platformLogger.getPlatformInfoString();
        const date = getUTCDateString();
        if (this._heartbeatsCache?.heartbeats == null) {
          this._heartbeatsCache = await this._heartbeatsCachePromise;
          if (this._heartbeatsCache?.heartbeats == null) {
            return;
          }
        }
        if (this._heartbeatsCache.lastSentHeartbeatDate === date || this._heartbeatsCache.heartbeats.some((singleDateHeartbeat) => singleDateHeartbeat.date === date)) {
          return;
        } else {
          this._heartbeatsCache.heartbeats.push({ date, agent });
          if (this._heartbeatsCache.heartbeats.length > MAX_NUM_STORED_HEARTBEATS) {
            const earliestHeartbeatIdx = getEarliestHeartbeatIdx(this._heartbeatsCache.heartbeats);
            this._heartbeatsCache.heartbeats.splice(earliestHeartbeatIdx, 1);
          }
        }
        return this._storage.overwrite(this._heartbeatsCache);
      } catch (e) {
        logger.warn(e);
      }
    }
    /**
     * Returns a base64 encoded string which can be attached to the heartbeat-specific header directly.
     * It also clears all heartbeats from memory as well as in IndexedDB.
     *
     * NOTE: Consuming product SDKs should not send the header if this method
     * returns an empty string.
     */
    async getHeartbeatsHeader() {
      try {
        if (this._heartbeatsCache === null) {
          await this._heartbeatsCachePromise;
        }
        if (this._heartbeatsCache?.heartbeats == null || this._heartbeatsCache.heartbeats.length === 0) {
          return "";
        }
        const date = getUTCDateString();
        const { heartbeatsToSend, unsentEntries } = extractHeartbeatsForHeader(this._heartbeatsCache.heartbeats);
        const headerString = base64urlEncodeWithoutPadding(JSON.stringify({ version: 2, heartbeats: heartbeatsToSend }));
        this._heartbeatsCache.lastSentHeartbeatDate = date;
        if (unsentEntries.length > 0) {
          this._heartbeatsCache.heartbeats = unsentEntries;
          await this._storage.overwrite(this._heartbeatsCache);
        } else {
          this._heartbeatsCache.heartbeats = [];
          void this._storage.overwrite(this._heartbeatsCache);
        }
        return headerString;
      } catch (e) {
        logger.warn(e);
        return "";
      }
    }
  };
  function getUTCDateString() {
    const today = /* @__PURE__ */ new Date();
    return today.toISOString().substring(0, 10);
  }
  function extractHeartbeatsForHeader(heartbeatsCache, maxSize = MAX_HEADER_BYTES) {
    const heartbeatsToSend = [];
    let unsentEntries = heartbeatsCache.slice();
    for (const singleDateHeartbeat of heartbeatsCache) {
      const heartbeatEntry = heartbeatsToSend.find((hb) => hb.agent === singleDateHeartbeat.agent);
      if (!heartbeatEntry) {
        heartbeatsToSend.push({
          agent: singleDateHeartbeat.agent,
          dates: [singleDateHeartbeat.date]
        });
        if (countBytes(heartbeatsToSend) > maxSize) {
          heartbeatsToSend.pop();
          break;
        }
      } else {
        heartbeatEntry.dates.push(singleDateHeartbeat.date);
        if (countBytes(heartbeatsToSend) > maxSize) {
          heartbeatEntry.dates.pop();
          break;
        }
      }
      unsentEntries = unsentEntries.slice(1);
    }
    return {
      heartbeatsToSend,
      unsentEntries
    };
  }
  var HeartbeatStorageImpl = class {
    constructor(app2) {
      this.app = app2;
      this._canUseIndexedDBPromise = this.runIndexedDBEnvironmentCheck();
    }
    async runIndexedDBEnvironmentCheck() {
      if (!isIndexedDBAvailable()) {
        return false;
      } else {
        return validateIndexedDBOpenable().then(() => true).catch(() => false);
      }
    }
    /**
     * Read all heartbeats.
     */
    async read() {
      const canUseIndexedDB = await this._canUseIndexedDBPromise;
      if (!canUseIndexedDB) {
        return { heartbeats: [] };
      } else {
        const idbHeartbeatObject = await readHeartbeatsFromIndexedDB(this.app);
        if (idbHeartbeatObject?.heartbeats) {
          return idbHeartbeatObject;
        } else {
          return { heartbeats: [] };
        }
      }
    }
    // overwrite the storage with the provided heartbeats
    async overwrite(heartbeatsObject) {
      const canUseIndexedDB = await this._canUseIndexedDBPromise;
      if (!canUseIndexedDB) {
        return;
      } else {
        const existingHeartbeatsObject = await this.read();
        return writeHeartbeatsToIndexedDB(this.app, {
          lastSentHeartbeatDate: heartbeatsObject.lastSentHeartbeatDate ?? existingHeartbeatsObject.lastSentHeartbeatDate,
          heartbeats: heartbeatsObject.heartbeats
        });
      }
    }
    // add heartbeats
    async add(heartbeatsObject) {
      const canUseIndexedDB = await this._canUseIndexedDBPromise;
      if (!canUseIndexedDB) {
        return;
      } else {
        const existingHeartbeatsObject = await this.read();
        return writeHeartbeatsToIndexedDB(this.app, {
          lastSentHeartbeatDate: heartbeatsObject.lastSentHeartbeatDate ?? existingHeartbeatsObject.lastSentHeartbeatDate,
          heartbeats: [
            ...existingHeartbeatsObject.heartbeats,
            ...heartbeatsObject.heartbeats
          ]
        });
      }
    }
  };
  function countBytes(heartbeatsCache) {
    return base64urlEncodeWithoutPadding(
      // heartbeatsCache wrapper properties
      JSON.stringify({ version: 2, heartbeats: heartbeatsCache })
    ).length;
  }
  function getEarliestHeartbeatIdx(heartbeats) {
    if (heartbeats.length === 0) {
      return -1;
    }
    let earliestHeartbeatIdx = 0;
    let earliestHeartbeatDate = heartbeats[0].date;
    for (let i = 1; i < heartbeats.length; i++) {
      if (heartbeats[i].date < earliestHeartbeatDate) {
        earliestHeartbeatDate = heartbeats[i].date;
        earliestHeartbeatIdx = i;
      }
    }
    return earliestHeartbeatIdx;
  }
  function registerCoreComponents(variant) {
    _registerComponent(new Component(
      "platform-logger",
      (container) => new PlatformLoggerServiceImpl(container),
      "PRIVATE"
      /* ComponentType.PRIVATE */
    ));
    _registerComponent(new Component(
      "heartbeat",
      (container) => new HeartbeatServiceImpl(container),
      "PRIVATE"
      /* ComponentType.PRIVATE */
    ));
    registerVersion(name$q, version$1, variant);
    registerVersion(name$q, version$1, "esm2020");
    registerVersion("fire-js", "");
  }
  registerCoreComponents("");

  // node_modules/firebase/app/dist/esm/index.esm.js
  var name2 = "firebase";
  var version2 = "12.19.0";
  registerVersion(name2, version2, "app");

  // node_modules/@firebase/data-connect/dist/index.esm.js
  var name3 = "@firebase/data-connect";
  var version3 = "0.7.4";
  var SDK_VERSION2 = "";
  function setSDKVersion(version4) {
    SDK_VERSION2 = version4;
  }
  var Code = {
    OTHER: "other",
    ALREADY_INITIALIZED: "already-initialized",
    NOT_INITIALIZED: "not-initialized",
    NOT_SUPPORTED: "not-supported",
    INVALID_ARGUMENT: "invalid-argument",
    PARTIAL_ERROR: "partial-error",
    UNAUTHORIZED: "unauthorized"
  };
  var DataConnectError = class _DataConnectError extends FirebaseError {
    constructor(code, message) {
      super(code, message);
      this.name = "DataConnectError";
      Object.setPrototypeOf(this, _DataConnectError.prototype);
    }
    /** @internal */
    toString() {
      return `${this.name}[code=${this.code}]: ${this.message}`;
    }
  };
  var DataConnectOperationError = class extends DataConnectError {
    /** @hideconstructor */
    constructor(message, response) {
      super(Code.PARTIAL_ERROR, message);
      this.name = "DataConnectOperationError";
      this.response = response;
    }
  };
  var EntityDataObject = class _EntityDataObject {
    getServerValue(key) {
      return this.serverValues[key];
    }
    constructor(globalID) {
      this.globalID = globalID;
      this.serverValues = {};
      this.referencedFrom = /* @__PURE__ */ new Set();
    }
    getServerValues() {
      return this.serverValues;
    }
    toJSON() {
      return {
        globalID: this.globalID,
        map: this.serverValues,
        referencedFrom: Array.from(this.referencedFrom)
      };
    }
    static fromJSON(json) {
      const edo = new _EntityDataObject(json.globalID);
      edo.serverValues = json.map;
      edo.referencedFrom = new Set(json.referencedFrom);
      return edo;
    }
    updateServerValue(key, value, requestedFrom) {
      this.serverValues[key] = value;
      this.referencedFrom.add(requestedFrom);
      return Array.from(this.referencedFrom);
    }
  };
  var GLOBAL_ID_KEY = "_id";
  var OBJECT_LISTS_KEY = "_objectLists";
  var REFERENCES_KEY = "_references";
  var SCALARS_KEY = "_scalars";
  var ENTITY_DATA_KEYS_KEY = "_entity_data_keys";
  var EntityNode = class _EntityNode {
    constructor() {
      this.scalars = {};
      this.references = {};
      this.objectLists = {};
      this.entityDataKeys = /* @__PURE__ */ new Set();
    }
    async loadData(queryId, values, entityIds, acc, cacheProvider) {
      if (values === void 0) {
        return;
      }
      if (typeof values !== "object" || Array.isArray(values)) {
        throw new DataConnectError(Code.INVALID_ARGUMENT, "EntityNode initialized with non-object value");
      }
      if (values === null) {
        return;
      }
      if (typeof values === "object" && entityIds && entityIds[GLOBAL_ID_KEY] && typeof entityIds[GLOBAL_ID_KEY] === "string") {
        this.globalId = entityIds[GLOBAL_ID_KEY];
        this.entityData = await cacheProvider.getEntityData(this.globalId);
      }
      for (const key in values) {
        if (values.hasOwnProperty(key)) {
          if (typeof values[key] === "object") {
            if (Array.isArray(values[key])) {
              const ids = entityIds && entityIds[key];
              const objArray = [];
              const scalarArray = [];
              for (const [index, value] of values[key].entries()) {
                if (typeof value === "object") {
                  if (Array.isArray(value)) ;
                  else {
                    const entityNode = new _EntityNode();
                    await entityNode.loadData(queryId, value, ids && ids[index], acc, cacheProvider);
                    objArray.push(entityNode);
                  }
                } else {
                  scalarArray.push(value);
                }
              }
              if (scalarArray.length > 0 && objArray.length > 0) {
                this.scalars[key] = values[key];
              } else if (scalarArray.length > 0) {
                if (this.entityData) {
                  const impactedRefs = this.entityData.updateServerValue(key, scalarArray, queryId);
                  this.entityDataKeys.add(key);
                  acc.add(impactedRefs);
                } else {
                  this.scalars[key] = scalarArray;
                }
              } else if (objArray.length > 0) {
                this.objectLists[key] = objArray;
              } else {
                this.scalars[key] = [];
              }
            } else {
              if (values[key] === null) {
                this.scalars[key] = null;
                continue;
              }
              const entityNode = new _EntityNode();
              await entityNode.loadData(queryId, values[key], entityIds && entityIds[key], acc, cacheProvider);
              this.references[key] = entityNode;
            }
          } else {
            if (this.entityData) {
              const impactedRefs = this.entityData.updateServerValue(key, values[key], queryId);
              this.entityDataKeys.add(key);
              acc.add(impactedRefs);
            } else {
              this.scalars[key] = values[key];
            }
          }
        }
      }
      if (this.entityData) {
        await cacheProvider.updateEntityData(this.entityData);
      }
    }
    toJSON(mode) {
      const resultObject = {};
      if (mode === EncodingMode.hydrated) {
        if (this.entityData) {
          for (const key of this.entityDataKeys) {
            resultObject[key] = this.entityData.getServerValue(key);
          }
        }
        if (this.scalars) {
          Object.assign(resultObject, this.scalars);
        }
        if (this.references) {
          for (const key in this.references) {
            if (this.references.hasOwnProperty(key)) {
              resultObject[key] = this.references[key].toJSON(mode);
            }
          }
        }
        if (this.objectLists) {
          for (const key in this.objectLists) {
            if (this.objectLists.hasOwnProperty(key)) {
              resultObject[key] = this.objectLists[key].map((obj) => obj.toJSON(mode));
            }
          }
        }
        return resultObject;
      } else {
        if (this.entityData) {
          resultObject[GLOBAL_ID_KEY] = this.entityData.globalID;
        }
        resultObject[ENTITY_DATA_KEYS_KEY] = Array.from(this.entityDataKeys);
        if (this.scalars) {
          resultObject[SCALARS_KEY] = this.scalars;
        }
        if (this.references) {
          const references = {};
          for (const key in this.references) {
            if (this.references.hasOwnProperty(key)) {
              references[key] = this.references[key].toJSON(mode);
            }
          }
          resultObject[REFERENCES_KEY] = references;
        }
        if (this.objectLists) {
          const objectLists = {};
          for (const key in this.objectLists) {
            if (this.objectLists.hasOwnProperty(key)) {
              objectLists[key] = this.objectLists[key].map((obj) => obj.toJSON(mode));
            }
          }
          resultObject[OBJECT_LISTS_KEY] = objectLists;
        }
      }
      return resultObject;
    }
    static fromJson(obj) {
      const sdo = new _EntityNode();
      if (obj.backingData) {
        sdo.entityData = EntityDataObject.fromJSON(obj.backingData);
      }
      sdo.globalId = obj.globalID;
      sdo.scalars = obj.scalars;
      if (obj.references) {
        const references = {};
        for (const key in obj.references) {
          if (obj.references.hasOwnProperty(key)) {
            references[key] = _EntityNode.fromJson(obj.references[key]);
          }
        }
        sdo.references = references;
      }
      if (obj.objectLists) {
        const objectLists = {};
        for (const key in obj.objectLists) {
          if (obj.objectLists.hasOwnProperty(key)) {
            objectLists[key] = obj.objectLists[key].map((obj2) => _EntityNode.fromJson(obj2));
          }
        }
        sdo.objectLists = objectLists;
      }
      return sdo;
    }
  };
  var EncodingMode;
  (function(EncodingMode2) {
    EncodingMode2[EncodingMode2["hydrated"] = 0] = "hydrated";
    EncodingMode2[EncodingMode2["dehydrated"] = 1] = "dehydrated";
  })(EncodingMode || (EncodingMode = {}));
  var ResultTree = class _ResultTree {
    /**
     * Create a {@link ResultTree} from a dehydrated JSON object.
     * @param value The dehydrated JSON object.
     * @returns The {@link ResultTree}.
     */
    static fromJson(value) {
      return new _ResultTree(EntityNode.fromJson(value.rootStub), value.maxAge, value.cachedAt, value.lastAccessed);
    }
    constructor(rootStub, maxAge = 0, cachedAt, _lastAccessed) {
      this.rootStub = rootStub;
      this.maxAge = maxAge;
      this.cachedAt = cachedAt;
      this._lastAccessed = _lastAccessed;
    }
    isStale() {
      return Date.now() - new Date(this.cachedAt.getTime()).getTime() > this.maxAge * 1e3;
    }
    updateMaxAge(maxAgeInSeconds) {
      this.maxAge = maxAgeInSeconds;
    }
    updateAccessed() {
      this._lastAccessed = /* @__PURE__ */ new Date();
    }
    get lastAccessed() {
      return this._lastAccessed;
    }
    getRootStub() {
      return this.rootStub;
    }
  };
  var ImpactedQueryRefsAccumulator = class {
    constructor(queryId) {
      this.queryId = queryId;
      this.impacted = /* @__PURE__ */ new Set();
    }
    add(impacted) {
      impacted.filter((ref) => ref !== this.queryId).forEach((ref) => this.impacted.add(ref));
    }
    consumeEvents() {
      const events = Array.from(this.impacted);
      this.impacted.clear();
      return events;
    }
  };
  var ResultTreeProcessor = class {
    /**
     * Hydrate the EntityNode into a JSON object so that it can be returned to the user.
     * @param rootStubObject
     * @returns {string}
     */
    hydrateResults(rootStubObject) {
      return rootStubObject.toJSON(EncodingMode.hydrated);
    }
    /**
     * Dehydrate results so that they can be stored in the cache.
     * @param json
     * @param entityIds
     * @param cacheProvider
     * @param queryId
     * @returns {Promise<DehydratedResults>}
     */
    async dehydrateResults(json, entityIds, cacheProvider, queryId) {
      const acc = new ImpactedQueryRefsAccumulator(queryId);
      const entityNode = new EntityNode();
      await entityNode.loadData(queryId, json, entityIds, acc, cacheProvider);
      return {
        entityNode,
        impacted: acc.consumeEvents()
      };
    }
  };
  var DataConnectCache = class {
    constructor(authProvider, projectId, connectorConfig2, host, cacheSettings) {
      this.authProvider = authProvider;
      this.projectId = projectId;
      this.connectorConfig = connectorConfig2;
      this.host = host;
      this.cacheSettings = cacheSettings;
      this.cacheProvider = null;
      this.uid = null;
      this.authProvider.addTokenChangeListener(async (_) => {
        const newUid = this.authProvider.getAuth().getUid();
        if (this.uid !== newUid) {
          this.cacheProvider?.close();
          this.uid = newUid;
          const identifier = await this.getIdentifier(this.uid);
          this.cacheProvider = this.initializeNewProviders(identifier);
        }
      });
    }
    async initialize() {
      if (!this.cacheProvider) {
        const identifier = await this.getIdentifier(this.uid);
        this.cacheProvider = this.initializeNewProviders(identifier);
      }
    }
    async getIdentifier(uid) {
      const identifier = `${"memory"}-${this.projectId}-${this.connectorConfig.service}-${this.connectorConfig.connector}-${this.connectorConfig.location}-${uid}-${this.host}`;
      const sha256 = await generateSHA256Hash(identifier);
      return sha256;
    }
    initializeNewProviders(identifier) {
      return this.cacheSettings.cacheProvider.initialize(identifier);
    }
    async containsResultTree(queryId) {
      await this.initialize();
      const resultTree = await this.cacheProvider.getResultTree(queryId);
      return resultTree !== void 0;
    }
    async getResultTree(queryId) {
      await this.initialize();
      return this.cacheProvider.getResultTree(queryId);
    }
    async getResultJSON(queryId) {
      await this.initialize();
      const processor = new ResultTreeProcessor();
      const cacheProvider = this.cacheProvider;
      const resultTree = await cacheProvider.getResultTree(queryId);
      if (!resultTree) {
        throw new DataConnectError(Code.INVALID_ARGUMENT, `${queryId} not found in cache. Call "update()" first.`);
      }
      return processor.hydrateResults(resultTree.getRootStub());
    }
    async update(queryId, serverValues, entityIds) {
      await this.initialize();
      const processor = new ResultTreeProcessor();
      const cacheProvider = this.cacheProvider;
      const { entityNode: stubDataObject, impacted } = await processor.dehydrateResults(serverValues, entityIds, cacheProvider, queryId);
      const now = /* @__PURE__ */ new Date();
      await cacheProvider.setResultTree(queryId, new ResultTree(stubDataObject, serverValues.maxAge || this.cacheSettings.maxAgeSeconds, now, now));
      return impacted;
    }
  };
  var AppCheckTokenProvider = class {
    constructor(app2, appCheckProvider) {
      this.appCheckProvider = appCheckProvider;
      if (_isFirebaseServerApp(app2) && app2.settings.appCheckToken) {
        this.serverAppAppCheckToken = app2.settings.appCheckToken;
      }
      this.appCheck = appCheckProvider?.getImmediate({ optional: true });
      if (!this.appCheck) {
        void appCheckProvider?.get().then((appCheck) => this.appCheck = appCheck).catch();
      }
    }
    getToken() {
      if (this.serverAppAppCheckToken) {
        return Promise.resolve({ token: this.serverAppAppCheckToken });
      }
      if (!this.appCheck) {
        return new Promise((resolve, reject) => {
          setTimeout(() => {
            if (this.appCheck) {
              this.getToken().then(resolve, reject);
            } else {
              resolve(null);
            }
          }, 0);
        });
      }
      return this.appCheck.getToken();
    }
    addTokenChangeListener(listener) {
      void this.appCheckProvider?.get().then((appCheck) => appCheck.addTokenListener(listener));
    }
  };
  var logger2 = new Logger("@firebase/data-connect");
  function logDebug(msg) {
    logger2.debug(`DataConnect (${SDK_VERSION2}): ${msg}`);
  }
  function logError(msg) {
    logger2.error(`DataConnect (${SDK_VERSION2}): ${msg}`);
  }
  var FirebaseAuthProvider = class {
    constructor(_appName, _options, _authProvider) {
      this._appName = _appName;
      this._options = _options;
      this._authProvider = _authProvider;
      this._auth = _authProvider.getImmediate({ optional: true });
      if (!this._auth) {
        _authProvider.onInit((auth) => this._auth = auth);
      }
    }
    getAuth() {
      return this._auth;
    }
    getToken(forceRefresh) {
      if (!this._auth) {
        return new Promise((resolve, reject) => {
          setTimeout(() => {
            if (this._auth) {
              this.getToken(forceRefresh).then(resolve, reject);
            } else {
              resolve(null);
            }
          }, 0);
        });
      }
      return this._auth.getToken(forceRefresh).catch((error) => {
        if (error && error.code === "auth/token-not-initialized") {
          logDebug("Got auth/token-not-initialized error.  Treating as null token.");
          return null;
        } else {
          logError("Error received when attempting to retrieve token: " + JSON.stringify(error));
          return Promise.reject(error);
        }
      });
    }
    addTokenChangeListener(listener) {
      this._auth?.addAuthTokenListener(listener);
    }
    removeTokenChangeListener(listener) {
      this._authProvider.get().then((auth) => auth.removeAuthTokenListener(listener)).catch((err) => logError(err));
    }
  };
  var QUERY_STR = "query";
  var MUTATION_STR = "mutation";
  var SOURCE_SERVER = "SERVER";
  var SOURCE_CACHE = "CACHE";
  function parseEntityIds(result) {
    const dataConnectExtensions = result.extensions?.dataConnect;
    const dataCopy = Object.assign(result);
    if (!dataConnectExtensions) {
      return dataCopy;
    }
    const ret = {};
    for (const extension of dataConnectExtensions) {
      const { path } = extension;
      populatePath(path, ret, extension);
    }
    return ret;
  }
  function populatePath(path, toUpdate, extension) {
    let curObj = toUpdate;
    for (const slice of path) {
      if (typeof curObj[slice] !== "object") {
        curObj[slice] = {};
      }
      curObj = curObj[slice];
    }
    if ("entityId" in extension && extension.entityId) {
      curObj["_id"] = extension.entityId;
    } else if ("entityIds" in extension) {
      const entityArr = extension.entityIds;
      for (let i = 0; i < entityArr.length; i++) {
        const entityId = entityArr[i];
        if (typeof curObj[i] === "undefined") {
          curObj[i] = {};
        }
        curObj[i]._id = entityId;
      }
    }
  }
  var encoderImpl;
  var decoderImpl;
  function setEncoder(encoder) {
    encoderImpl = encoder;
  }
  function setDecoder(decoder) {
    decoderImpl = decoder;
  }
  function sortKeysForObj(o) {
    return Object.keys(o).sort().reduce((accumulator, currentKey) => {
      accumulator[currentKey] = o[currentKey];
      return accumulator;
    }, {});
  }
  setEncoder((o) => JSON.stringify(sortKeysForObj(o)));
  setDecoder((s) => sortKeysForObj(JSON.parse(s)));
  function getRefSerializer(queryRef, data, source, fetchTime) {
    return function toJSON() {
      return {
        data,
        refInfo: {
          name: queryRef.name,
          variables: queryRef.variables,
          connectorConfig: {
            projectId: queryRef.dataConnect.app.options.projectId,
            ...queryRef.dataConnect.getSettings()
          }
        },
        fetchTime,
        source
      };
    };
  }
  var QueryManager = class {
    async preferCacheResults(queryRef, allowStale = false) {
      let cacheResult;
      try {
        cacheResult = await this.fetchCacheResults(queryRef, allowStale);
      } catch (e) {
      }
      if (cacheResult) {
        return cacheResult;
      }
      return this.fetchServerResults(queryRef);
    }
    constructor(transport, dc, cache) {
      this.transport = transport;
      this.dc = dc;
      this.cache = cache;
      this.callbacks = /* @__PURE__ */ new Map();
      this.subscriptionCache = /* @__PURE__ */ new Map();
      this.queue = [];
    }
    async waitForQueuedWrites() {
      for (const promise of this.queue) {
        await promise;
      }
      this.queue = [];
    }
    updateSSR(updatedData) {
      this.queue.push(this.updateCache(updatedData).then(async (result) => this.publishCacheResultsToSubscribers(result, updatedData.fetchTime)));
    }
    async updateCache(result, extensions) {
      await this.waitForQueuedWrites();
      if (this.cache) {
        const entityIds = parseEntityIds(result);
        const updatedMaxAge = getMaxAgeFromExtensions(extensions);
        if (updatedMaxAge !== void 0) {
          this.cache.cacheSettings.maxAgeSeconds = updatedMaxAge;
        }
        return this.cache.update(encoderImpl({
          name: result.ref.name,
          variables: result.ref.variables,
          refType: QUERY_STR
        }), result.data, entityIds);
      } else {
        const key = encoderImpl({
          name: result.ref.name,
          variables: result.ref.variables,
          refType: QUERY_STR
        });
        this.subscriptionCache.set(key, result);
        return [key];
      }
    }
    addSubscription(queryRef, onResultCallback, onCompleteCallback, onErrorCallback, initialCache) {
      const key = encoderImpl({
        name: queryRef.name,
        variables: queryRef.variables,
        refType: QUERY_STR
      });
      const unsubscribe = () => {
        if (this.callbacks.has(key)) {
          const callbackList = this.callbacks.get(key);
          const newList = callbackList.filter((callback) => callback !== subscription);
          this.callbacks.set(key, newList);
          if (newList.length === 0) {
            this.callbacks.delete(key);
            this.transport.invokeUnsubscribe(queryRef.name, queryRef.variables);
          }
          onCompleteCallback?.();
        }
      };
      const subscription = {
        userCallback: onResultCallback,
        errCallback: onErrorCallback,
        unsubscribe
      };
      if (initialCache) {
        this.updateSSR(initialCache);
      }
      const promise = this.preferCacheResults(
        queryRef,
        /*allowStale=*/
        true
      );
      promise.then(void 0, (err) => {
      });
      if (this.callbacks.has(key)) {
        this.callbacks.get(key).push(subscription);
      } else {
        this.callbacks.set(key, [
          subscription
        ]);
        this.transport.invokeSubscribe(this.makeSubscribeObserver(queryRef), queryRef.name, queryRef.variables);
      }
      return unsubscribe;
    }
    async fetchServerResults(queryRef) {
      await this.waitForQueuedWrites();
      const key = encoderImpl({
        name: queryRef.name,
        variables: queryRef.variables,
        refType: QUERY_STR
      });
      try {
        const result = await this.transport.invokeQuery(queryRef.name, queryRef.variables);
        const fetchTime = Date.now().toString();
        const originalExtensions = result.extensions;
        const queryResult = {
          ...result,
          ref: queryRef,
          source: SOURCE_SERVER,
          fetchTime,
          data: result.data,
          extensions: getDataConnectExtensionsWithoutMaxAge(originalExtensions),
          toJSON: getRefSerializer(queryRef, result.data, SOURCE_SERVER, fetchTime)
        };
        const updatedKeys = await this.updateCache(queryResult, originalExtensions?.dataConnect);
        this.publishDataToSubscribers(key, queryResult);
        if (this.cache) {
          await this.publishCacheResultsToSubscribers(updatedKeys, fetchTime);
        } else {
          this.subscriptionCache.set(key, queryResult);
        }
        return queryResult;
      } catch (e) {
        this.publishErrorToSubscribers(key, e);
        throw e;
      }
    }
    async fetchCacheResults(queryRef, allowStale = false) {
      await this.waitForQueuedWrites();
      let result;
      if (!this.cache) {
        result = await this.getFromSubscriberCache(queryRef);
      } else {
        result = await this.getFromResultTreeCache(queryRef, allowStale);
      }
      if (!result) {
        throw new DataConnectError(Code.OTHER, "No cache entry found for query: " + queryRef.name);
      }
      const fetchTime = Date.now().toString();
      const queryResult = {
        ...result,
        ref: queryRef,
        source: SOURCE_CACHE,
        fetchTime,
        data: result.data,
        extensions: result.extensions,
        toJSON: getRefSerializer(queryRef, result.data, SOURCE_CACHE, fetchTime)
      };
      if (this.cache) {
        const key = encoderImpl({
          name: queryRef.name,
          variables: queryRef.variables,
          refType: QUERY_STR
        });
        await this.publishCacheResultsToSubscribers([key], fetchTime);
      } else {
        const key = encoderImpl({
          name: queryRef.name,
          variables: queryRef.variables,
          refType: QUERY_STR
        });
        this.subscriptionCache.set(key, queryResult);
        this.publishDataToSubscribers(key, queryResult);
      }
      return queryResult;
    }
    publishErrorToSubscribers(key, err) {
      this.callbacks.get(key)?.forEach((subscription) => {
        if (subscription.errCallback) {
          subscription.errCallback(err);
        }
      });
    }
    async getFromResultTreeCache(queryRef, allowStale = false) {
      const key = encoderImpl({
        name: queryRef.name,
        variables: queryRef.variables,
        refType: QUERY_STR
      });
      if (!this.cache || !await this.cache.containsResultTree(key)) {
        return null;
      }
      const cacheResult = await this.cache.getResultJSON(key);
      const resultTree = await this.cache.getResultTree(key);
      if (!allowStale && resultTree.isStale()) {
        return null;
      }
      const result = {
        source: SOURCE_CACHE,
        ref: queryRef,
        data: cacheResult,
        toJSON: getRefSerializer(queryRef, cacheResult, SOURCE_CACHE, resultTree.cachedAt.toString()),
        fetchTime: resultTree.cachedAt.toString()
      };
      (await this.cache.getResultTree(key)).updateAccessed();
      return result;
    }
    async getFromSubscriberCache(queryRef) {
      const key = encoderImpl({
        name: queryRef.name,
        variables: queryRef.variables,
        refType: QUERY_STR
      });
      if (!this.subscriptionCache.has(key)) {
        return;
      }
      const result = this.subscriptionCache.get(key);
      result.source = SOURCE_CACHE;
      result.toJSON = getRefSerializer(result.ref, result.data, SOURCE_CACHE, result.fetchTime);
      return result;
    }
    /** Call the registered onNext callbacks for the given key */
    publishDataToSubscribers(key, queryResult) {
      if (!this.callbacks.has(key)) {
        return;
      }
      const subscribers = this.callbacks.get(key);
      subscribers.forEach((callback) => {
        callback.userCallback(queryResult);
      });
    }
    async publishCacheResultsToSubscribers(impactedQueries, fetchTime) {
      if (!this.cache) {
        return;
      }
      for (const query of impactedQueries) {
        const callbacks = this.callbacks.get(query);
        if (!callbacks) {
          continue;
        }
        const newJson = (await this.cache.getResultTree(query)).getRootStub().toJSON(EncodingMode.hydrated);
        const { name: name4, variables } = decoderImpl(query);
        const queryRef = {
          dataConnect: this.dc,
          refType: QUERY_STR,
          name: name4,
          variables
        };
        this.publishDataToSubscribers(query, {
          data: newJson,
          fetchTime,
          ref: queryRef,
          source: SOURCE_CACHE,
          toJSON: getRefSerializer(queryRef, newJson, SOURCE_CACHE, fetchTime)
        });
      }
    }
    enableEmulator(host, port) {
      this.transport.useEmulator(host, port);
    }
    /**
     * Create a new {@link SubscribeObserver} for the given QueryRef. This will be passed to
     * {@link DataConnectTransportInterface.invokeSubscribe | invokeSubscribe()} to notify the query
     * layer of data update notifications or if the stream disconnected.
     */
    makeSubscribeObserver(queryRef) {
      const key = encoderImpl({
        name: queryRef.name,
        variables: queryRef.variables,
        refType: QUERY_STR
      });
      return {
        onData: async (response) => {
          await this.handleStreamNotification(key, response, queryRef);
        },
        onDisconnect: (code, reason) => {
          this.handleStreamDisconnect(key, code, reason);
        },
        onError: (error) => {
          this.publishErrorToSubscribers(key, error);
        }
      };
    }
    /**
     * Handle a data update notification from the stream. Notify subscribers of results/errors, and
     * update the cache.
     */
    async handleStreamNotification(key, response, queryRef) {
      if (response.errors && response.errors.length > 0) {
        const stringified = JSON.stringify(response.errors.map((e) => {
          if (e && typeof e === "object") {
            return {
              message: e.message,
              code: e.code
            };
          }
          return e;
        }));
        const failureResponse = {
          errors: response.errors,
          data: response.data
        };
        const error = new DataConnectOperationError("DataConnect error received from subscribe notification: " + stringified, failureResponse);
        this.publishErrorToSubscribers(key, error);
        return;
      }
      const fetchTime = Date.now().toString();
      const queryResult = {
        ref: queryRef,
        source: SOURCE_SERVER,
        fetchTime,
        data: response.data,
        extensions: getDataConnectExtensionsWithoutMaxAge(response.extensions),
        toJSON: getRefSerializer(queryRef, response.data, SOURCE_SERVER, fetchTime)
      };
      const updatedKeys = await this.updateCache(queryResult, response.extensions?.dataConnect);
      this.publishDataToSubscribers(key, queryResult);
      if (this.cache) {
        await this.publishCacheResultsToSubscribers(updatedKeys, fetchTime);
      }
    }
    /**
     * Handle a disconnect from the stream. Unsubscribe all callbacks for the given key.
     */
    handleStreamDisconnect(key, code, reason) {
      const error = new DataConnectError(code, reason);
      this.publishErrorToSubscribers(key, error);
      const callbacks = this.callbacks.get(key);
      if (callbacks) {
        [...callbacks].forEach((cb) => cb.unsubscribe());
      }
      return;
    }
  };
  function getMaxAgeFromExtensions(extensions) {
    if (!extensions) {
      return;
    }
    for (const extension of extensions) {
      if ("maxAge" in extension && extension.maxAge !== void 0 && extension.maxAge !== null) {
        if (extension.maxAge.endsWith("s")) {
          return Number(extension.maxAge.substring(0, extension.maxAge.length - 1));
        }
      }
    }
  }
  function getDataConnectExtensionsWithoutMaxAge(extensions) {
    return {
      dataConnect: extensions.dataConnect?.filter((extension) => "entityId" in extension || "entityIds" in extension)
    };
  }
  var CallerSdkTypeEnum = {
    Base: "Base",
    // Core JS SDK
    Generated: "Generated",
    // Generated JS SDK
    TanstackReactCore: "TanstackReactCore",
    // Tanstack non-generated React SDK
    GeneratedReact: "GeneratedReact",
    // Tanstack non-generated Angular SDK
    TanstackAngularCore: "TanstackAngularCore",
    // Tanstack non-generated Angular SDK
    GeneratedAngular: "GeneratedAngular"
    // Generated Angular SDK
  };
  function getGoogApiClientValue$1(isUsingGen, callerSdkType) {
    let str = "gl-js/ fire/" + SDK_VERSION2;
    if (callerSdkType !== CallerSdkTypeEnum.Base && callerSdkType !== CallerSdkTypeEnum.Generated) {
      str += " js/" + callerSdkType.toLowerCase();
    } else if (isUsingGen || callerSdkType === CallerSdkTypeEnum.Generated) {
      str += " js/gen";
    }
    return str;
  }
  var AbstractDataConnectTransport = class {
    constructor(options, apiKey, appId, authProvider, appCheckProvider, transportOptions, _isUsingGen = false, _callerSdkType = CallerSdkTypeEnum.Base) {
      this.apiKey = apiKey;
      this.appId = appId;
      this.authProvider = authProvider;
      this.appCheckProvider = appCheckProvider;
      this._isUsingGen = _isUsingGen;
      this._callerSdkType = _callerSdkType;
      this._host = "";
      this._location = "l";
      this._connectorName = "";
      this._secure = true;
      this._project = "p";
      this._authToken = null;
      this._appCheckToken = null;
      this._lastToken = null;
      this._isUsingEmulator = false;
      if (transportOptions) {
        if (typeof transportOptions.port === "number") {
          this._port = transportOptions.port;
        }
        if (typeof transportOptions.sslEnabled !== "undefined") {
          this._secure = transportOptions.sslEnabled;
        }
        this._host = transportOptions.host;
      }
      const { location, projectId: project, connector, service } = options;
      if (location) {
        this._location = location;
      }
      if (project) {
        this._project = project;
      }
      this._serviceName = service;
      if (!connector) {
        throw new DataConnectError(Code.INVALID_ARGUMENT, "Connector Name required!");
      }
      this._connectorName = connector;
      this._connectorResourcePath = `projects/${this._project}/locations/${this._location}/services/${this._serviceName}/connectors/${this._connectorName}`;
      this.authProvider?.addTokenChangeListener((token) => {
        logDebug(`New Token Available: ${token}`);
        this.onAuthTokenChanged(token);
      });
      this.appCheckProvider?.addTokenChangeListener((result) => {
        const { token } = result;
        logDebug(`New App Check Token Available: ${token}`);
        this._appCheckToken = token;
      });
    }
    useEmulator(host, port, isSecure) {
      this._host = host;
      this._isUsingEmulator = true;
      if (typeof port === "number") {
        this._port = port;
      }
      if (typeof isSecure !== "undefined") {
        this._secure = isSecure;
      }
    }
    async getWithAuth(forceToken = false) {
      let starterPromise = new Promise((resolve) => resolve(this._authToken));
      if (this.appCheckProvider) {
        const appCheckToken = await this.appCheckProvider.getToken();
        if (appCheckToken) {
          this._appCheckToken = appCheckToken.token;
        }
      }
      if (this.authProvider) {
        starterPromise = this.authProvider.getToken(
          /*forceToken=*/
          forceToken
        ).then((data) => {
          if (!data) {
            return null;
          }
          this._authToken = data.accessToken;
          return this._authToken;
        });
      } else {
        starterPromise = new Promise((resolve) => resolve(""));
      }
      return starterPromise;
    }
    async withRetry(promiseFactory, retry = false) {
      let isNewToken = false;
      return this.getWithAuth(retry).then((res) => {
        isNewToken = this._lastToken !== res;
        this._lastToken = res;
        return res;
      }).then(promiseFactory).catch((err) => {
        if ("code" in err && err.code === Code.UNAUTHORIZED && !retry && isNewToken) {
          logDebug("Retrying due to unauthorized");
          return this.withRetry(promiseFactory, true);
        }
        throw err;
      });
    }
    _setLastToken(lastToken) {
      this._lastToken = lastToken;
    }
    _setCallerSdkType(callerSdkType) {
      this._callerSdkType = callerSdkType;
    }
  };
  var connectFetch = globalThis.fetch;
  function getGoogApiClientValue(_isUsingGen, _callerSdkType) {
    let str = "gl-js/ fire/" + SDK_VERSION2;
    if (_callerSdkType !== CallerSdkTypeEnum.Base && _callerSdkType !== CallerSdkTypeEnum.Generated) {
      str += " js/" + _callerSdkType.toLowerCase();
    } else if (_isUsingGen || _callerSdkType === CallerSdkTypeEnum.Generated) {
      str += " js/gen";
    }
    return str;
  }
  async function dcFetch(url, body, { signal }, appId, accessToken, appCheckToken, _isUsingGen, _callerSdkType, _isUsingEmulator) {
    if (!connectFetch) {
      throw new DataConnectError(Code.OTHER, "No Fetch Implementation detected!");
    }
    const headers = {
      "Content-Type": "application/json",
      "X-Goog-Api-Client": getGoogApiClientValue(_isUsingGen, _callerSdkType),
      "X-Client-Version": `web/${SDK_VERSION2}`
    };
    if (accessToken) {
      headers["X-Firebase-Auth-Token"] = accessToken;
    }
    if (appId) {
      headers["x-firebase-gmpid"] = appId;
    }
    if (appCheckToken) {
      headers["X-Firebase-AppCheck"] = appCheckToken;
    }
    const bodyStr = JSON.stringify(body);
    const fetchOptions = {
      body: bodyStr,
      method: "POST",
      headers,
      signal
    };
    if (isCloudWorkstation(url) && _isUsingEmulator) {
      fetchOptions.credentials = "include";
    }
    let response;
    try {
      response = await connectFetch(url, fetchOptions);
    } catch (err) {
      const message2 = err && typeof err === "object" && "message" in err ? err["message"] : String(err);
      throw new DataConnectError(Code.OTHER, "Failed to fetch: " + message2);
    }
    let jsonResponse;
    try {
      jsonResponse = await response.json();
    } catch (e) {
      const message2 = e && typeof e === "object" && "message" in e ? e["message"] : String(e);
      throw new DataConnectError(Code.OTHER, "Failed to parse JSON response: " + message2);
    }
    const message = getErrorMessage(jsonResponse);
    if (response.status >= 400) {
      logError("Error while performing request: " + JSON.stringify(jsonResponse));
      if (response.status === 401) {
        throw new DataConnectError(Code.UNAUTHORIZED, message);
      }
      throw new DataConnectError(Code.OTHER, message);
    }
    if (jsonResponse.errors && jsonResponse.errors.length) {
      const stringified = JSON.stringify(jsonResponse.errors);
      const failureResponse = {
        errors: jsonResponse.errors,
        data: jsonResponse.data
      };
      throw new DataConnectOperationError("DataConnect error while performing request: " + stringified, failureResponse);
    }
    if (!jsonResponse.extensions) {
      jsonResponse.extensions = {
        dataConnect: []
      };
    }
    return jsonResponse;
  }
  function getErrorMessage(obj) {
    if ("message" in obj && obj.message) {
      return obj.message;
    }
    return JSON.stringify(obj);
  }
  var PROD_HOST = "firebasedataconnect.googleapis.com";
  var WEBSOCKET_PATH = "ws/google.firebase.dataconnect.v1.ConnectorStreamService";
  function restUrlBuilder(projectConfig, transportOptions) {
    const { connector, location, projectId: project, service } = projectConfig;
    const { host, sslEnabled, port } = transportOptions;
    const protocol = sslEnabled ? "https" : "http";
    const realHost = host || PROD_HOST;
    let baseUrl = `${protocol}://${realHost}`;
    if (typeof port === "number") {
      baseUrl += `:${port}`;
    } else if (typeof port !== "undefined") {
      logError("Port type is of an invalid type");
      throw new DataConnectError(Code.INVALID_ARGUMENT, "Incorrect type for port passed in!");
    }
    return `${baseUrl}/v1/projects/${project}/locations/${location}/services/${service}/connectors/${connector}`;
  }
  function websocketUrlBuilder(projectConfig, transportOptions) {
    const { location, projectId, service } = projectConfig;
    const { host, sslEnabled, port } = transportOptions;
    const protocol = sslEnabled ? "wss" : "ws";
    const realHost = host || PROD_HOST;
    let baseUrl = `${protocol}://${realHost}`;
    if (typeof port === "number") {
      baseUrl += `:${port}`;
    } else if (typeof port !== "undefined") {
      logError("Port type is of an invalid type");
      throw new DataConnectError(Code.INVALID_ARGUMENT, "Incorrect type for port passed in!");
    }
    return `${baseUrl}/${WEBSOCKET_PATH}.Connect/${projectId}/locations/${location}/services/${service}`;
  }
  function addToken(url, apiKey) {
    if (!apiKey) {
      return url;
    }
    const newUrl = new URL(url);
    newUrl.searchParams.append("key", apiKey);
    return newUrl.toString();
  }
  var RESTTransport = class extends AbstractDataConnectTransport {
    constructor(options, apiKey, appId, authProvider, appCheckProvider, transportOptions, _isUsingGen = false, _callerSdkType = CallerSdkTypeEnum.Base) {
      super(options, apiKey, appId, authProvider, appCheckProvider, transportOptions, _isUsingGen, _callerSdkType);
      this.invokeQuery = (queryName, body) => {
        const abortController = new AbortController();
        const withAuth = this.withRetry(() => dcFetch(addToken(`${this.endpointUrl}:executeQuery`, this.apiKey), {
          name: this._connectorResourcePath,
          operationName: queryName,
          variables: body
        }, abortController, this.appId, this._authToken, this._appCheckToken, this._isUsingGen, this._callerSdkType, this._isUsingEmulator));
        return withAuth;
      };
      this.invokeMutation = (mutationName, body) => {
        const abortController = new AbortController();
        const taskResult = this.withRetry(() => {
          return dcFetch(addToken(`${this.endpointUrl}:executeMutation`, this.apiKey), {
            name: this._connectorResourcePath,
            operationName: mutationName,
            variables: body
          }, abortController, this.appId, this._authToken, this._appCheckToken, this._isUsingGen, this._callerSdkType, this._isUsingEmulator);
        });
        return taskResult;
      };
    }
    get endpointUrl() {
      return restUrlBuilder({
        connector: this._connectorName,
        location: this._location,
        projectId: this._project,
        service: this._serviceName
      }, {
        host: this._host,
        sslEnabled: this._secure,
        port: this._port
      });
    }
    invokeSubscribe(observer, queryName, body) {
      throw new DataConnectError(Code.NOT_SUPPORTED, "Subscriptions are not supported using REST!");
    }
    invokeUnsubscribe(queryName, body) {
      throw new DataConnectError(Code.NOT_SUPPORTED, "Unsubscriptions are not supported using REST!");
    }
    onAuthTokenChanged(newToken) {
      this._authToken = newToken;
    }
  };
  var FIRST_REQUEST_ID = 1;
  var IDLE_CONNECTION_TIMEOUT_MS = 15 * 1e3;
  var INITIAL_RECONNECT_DELAY_MS = 1e3;
  var MAX_RECONNECT_DELAY_MS = 60 * 1e3;
  var RECONNECT_BACKOFF_FACTOR = 1.5;
  var AbstractDataConnectStreamTransport = class extends AbstractDataConnectTransport {
    /** Is the stream currently waiting to close connection? */
    get isPendingClose() {
      return !!this.idleTimeout;
    }
    /** True if there are active subscriptions on the stream */
    get hasActiveSubscriptions() {
      return this.activeInvokeSubscribeRequests.size > 0;
    }
    /** True if there are active execute or mutation requests on the stream */
    get hasActiveExecuteRequests() {
      return this.activeInvokeQueryRequests.size > 0 || this.activeInvokeMutationRequests.size > 0;
    }
    constructor(options, apiKey, appId, authProvider, appCheckProvider, transportOptions, _isUsingGen = false, _callerSdkType = CallerSdkTypeEnum.Base) {
      super(options, apiKey, appId, authProvider, appCheckProvider, transportOptions, _isUsingGen, _callerSdkType);
      this.apiKey = apiKey;
      this.appId = appId;
      this.authProvider = authProvider;
      this.appCheckProvider = appCheckProvider;
      this._isUsingGen = _isUsingGen;
      this._callerSdkType = _callerSdkType;
      this.isUnableToConnect = false;
      this.requestNumber = FIRST_REQUEST_ID;
      this.activeInvokeQueryRequests = /* @__PURE__ */ new Map();
      this.queuedInvokeQueryRequests = /* @__PURE__ */ new Map();
      this.activeInvokeMutationRequests = /* @__PURE__ */ new Map();
      this.activeInvokeSubscribeRequests = /* @__PURE__ */ new Map();
      this.executeRequestPromises = /* @__PURE__ */ new Map();
      this.resumeRequestPromises = /* @__PURE__ */ new Map();
      this.subscribeObservers = /* @__PURE__ */ new Map();
      this.pendingCancellations = /* @__PURE__ */ new Map();
      this.idleTimeout = null;
      this.hasWaitedForInitialAuth = false;
      this.reconnectDelayMs = INITIAL_RECONNECT_DELAY_MS;
      this.reconnectTimer = null;
      this.reconnectAttempts = 0;
      this.removeOnlineEventListener = null;
      this.removeVisibilityChangeEventListener = null;
      this.onOnlineEventListener = () => {
        if (this.reconnectTimer) {
          this.cancelReconnect();
          void this.attemptReconnect();
        }
      };
      this.onVisibilityChangeEventListener = () => {
        const doc = globalThis.document;
        if (doc && doc.visibilityState === "visible" && this.reconnectTimer) {
          this.cancelReconnect();
          void this.attemptReconnect();
        }
      };
      this.isFirstStreamMessage = true;
      this.lastSentAuthToken = null;
      this.registerBrowserEventListeners();
    }
    /**
     * Register event listeners for browser-specific events like online/offline and visibility changes.
     */
    registerBrowserEventListeners() {
      if ("addEventListener" in globalThis) {
        const listener = this.onOnlineEventListener;
        globalThis.addEventListener("online", listener);
        this.removeOnlineEventListener = () => globalThis.removeEventListener("online", listener);
      }
      const doc = globalThis.document;
      if (doc && "addEventListener" in doc) {
        const listener = this.onVisibilityChangeEventListener;
        doc.addEventListener("visibilitychange", listener);
        this.removeVisibilityChangeEventListener = () => doc.removeEventListener("visibilitychange", listener);
      }
    }
    /**
     * Remove event listeners registered by {@linkcode AbstractDataConnectStreamTransport.registerBrowserEventListeners | registerBrowserEventListeners()}
     * for browser-specific events like online/offline and visibility changes.
     */
    cleanupBrowserEventListeners() {
      this.removeVisibilityChangeEventListener?.();
      this.removeVisibilityChangeEventListener = null;
      this.removeOnlineEventListener?.();
      this.removeOnlineEventListener = null;
    }
    /**
     * Disposes of the transport instance, cleaning up event listeners and timers,
     * and closing the connection.
     */
    async cleanupAndTerminate(code, reason) {
      this.cleanupBrowserEventListeners();
      this.cancelReconnect();
      this.cancelClose();
      this.rejectAllRequests(code ?? Code.OTHER, reason ?? "Stream disposed.");
      await this.closeConnection();
      this.onCloseCallback?.();
    }
    /**
     * Generates and returns the next Request ID. Starts at {@linkcode FIRST_REQUEST_ID} and increments
     * for each request sent.
     */
    nextRequestId() {
      return (this.requestNumber++).toString();
    }
    /**
     * Tracks an {@linkcode invokeMutation} request, storing the request body and creating and storing a
     * response promise that will be resolved when the response is received.
     * @returns The tracked {@linkcode InvokeOperationPromise}.
     *
     * @remarks
     * This method returns a promise, but is synchronous.
     */
    trackInvokeMutationRequest(requestId, mapKey, executeBody) {
      let resolveFn;
      let rejectFn;
      const responsePromise = new Promise((resolve, reject) => {
        resolveFn = resolve;
        rejectFn = reject;
      });
      const executeRequestPromise = {
        responsePromise,
        resolveFn,
        rejectFn
      };
      const activeRequests = this.activeInvokeMutationRequests.get(mapKey) || [];
      activeRequests.push(executeBody);
      this.activeInvokeMutationRequests.set(mapKey, activeRequests);
      this.executeRequestPromises.set(requestId, executeRequestPromise);
      return executeRequestPromise;
    }
    /**
     * Tracks an {@linkcode invokeSubscribe} request, storing the request body and the {@linkcode SubscribeObserver}.
     * @remarks
     * This method is synchronous.
     */
    trackInvokeSubscribeRequest(requestId, mapKey, subscribeBody, observer) {
      this.activeInvokeSubscribeRequests.set(mapKey, subscribeBody);
      this.subscribeObservers.set(requestId, observer);
    }
    /**
     * Cleans up the query execute request tracking data structures, deleting the tracked request and
     * it's associated promise.
     */
    cleanupInvokeQueryRequest(requestId, mapKey) {
      this.activeInvokeQueryRequests.delete(mapKey);
      this.executeRequestPromises.delete(requestId);
      this.resumeRequestPromises.delete(requestId);
    }
    /**
     * Cleans up the mutation execute request tracking data structures, deleting the tracked request and
     * it's associated promise.
     */
    cleanupInvokeMutationRequest(requestId, mapKey) {
      const executeRequests = this.activeInvokeMutationRequests.get(mapKey);
      if (executeRequests) {
        const updatedRequests = executeRequests.filter((request) => request.requestId !== requestId);
        if (updatedRequests.length > 0) {
          this.activeInvokeMutationRequests.set(mapKey, updatedRequests);
        } else {
          this.activeInvokeMutationRequests.delete(mapKey);
        }
      }
      this.executeRequestPromises.delete(requestId);
    }
    /**
     * Cleans up the subscribe request tracking data structures, deleting the tracked request and
     * it's associated promise.
     */
    cleanupInvokeSubscribeRequest(requestId, mapKey) {
      this.activeInvokeSubscribeRequests.delete(mapKey);
      this.subscribeObservers.delete(requestId);
    }
    /**
     * Cancel reconnecting.
     */
    cancelReconnect() {
      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
      }
    }
    /**
     * Starts the backoff timer for reconnection attempts. We use an exponential backoff with randomized
     * jitter to prevent overwhelming the backend with connection attempts.
     */
    startReconnectBackoff() {
      if (this.reconnectTimer) {
        return;
      }
      this.reconnectAttempts++;
      const delay = this.reconnectDelayMs;
      this.reconnectDelayMs = Math.min(this.reconnectDelayMs * RECONNECT_BACKOFF_FACTOR, MAX_RECONNECT_DELAY_MS);
      const jitter = (Math.random() - 0.5) * delay;
      this.reconnectTimer = setTimeout(() => {
        this.reconnectTimer = null;
        void this.attemptReconnect();
      }, delay + jitter);
    }
    async attemptReconnect() {
      try {
        await this.ensureConnection();
        this.reconnectDelayMs = INITIAL_RECONNECT_DELAY_MS;
        this.reconnectAttempts = 0;
        await this.retriggerActiveRequests();
      } catch (e) {
        if (e instanceof FirebaseError) {
          logDebug(`Reconnect attempt #${this.reconnectAttempts} failed with Firebase error: ${e.message}. Retrying...`);
          this.startReconnectBackoff();
        } else {
          logError(`Unexpected error during reconnect attempt #${this.reconnectAttempts}: ${e}`);
          void this.cleanupAndTerminate(Code.OTHER, `Unexpected error during reconnect attempt #${this.reconnectAttempts}: ${e}`);
        }
      }
    }
    /**
     * Retriggers all active requests on the stream connection - first subscribes, then query executions,
     * and skip mutations. Used after a successful reconnection.
     */
    async retriggerActiveRequests() {
      for (const [_, subscribeBody] of this.activeInvokeSubscribeRequests) {
        await this.sendRequestMessage(subscribeBody);
      }
      for (const [_, requestBody] of this.activeInvokeQueryRequests) {
        await this.sendRequestMessage(requestBody);
      }
    }
    /**
     * Indicates whether we should include the auth token in the next message.
     * Only true if there is an auth token and it is different from the last sent auth token, or this
     * is the first message.
     */
    get shouldIncludeAuth() {
      return this.isFirstStreamMessage || !!this._authToken && this._authToken !== this.lastSentAuthToken;
    }
    /**
     * Called by the concrete transport implementation when the physical connection is ready.
     */
    onConnectionReady() {
      this.isFirstStreamMessage = true;
      this.lastSentAuthToken = null;
      this.hasWaitedForInitialAuth = false;
    }
    /**
     * Begin closing the connection. Waits for {@linkcode IDLE_CONNECTION_TIMEOUT_MS} without cleaning up
     * any requests (meaning it will not close after the timeout unless the requests are closed first).
     * This is a graceful close - it will be called when there are no more active subscriptions, so
     * there's no need to cleanup.
     */
    startIdleCloseTimeout() {
      if (this.idleTimeout) {
        return;
      }
      this.idleTimeout = setTimeout(() => {
        this.idleTimeout = null;
        if (this.hasActiveSubscriptions || this.hasActiveExecuteRequests) {
          return;
        }
        void this.cleanupAndTerminate(Code.OTHER, "Stream closed due to idleness.");
      }, IDLE_CONNECTION_TIMEOUT_MS);
    }
    /**
     * Cancel closing the connection.
     */
    cancelClose() {
      if (this.idleTimeout) {
        clearTimeout(this.idleTimeout);
        this.idleTimeout = null;
      }
    }
    /**
     * Reject all active execute promises and notify all subscribe observers with the given error.
     * Clear active request tracking maps without cancelling or re-invoking any requests.
     */
    rejectAllRequests(code, reason) {
      this.activeInvokeQueryRequests.clear();
      this.activeInvokeMutationRequests.clear();
      this.activeInvokeSubscribeRequests.clear();
      const error = new DataConnectError(code, reason);
      for (const [mapKey, { rejectFn }] of this.queuedInvokeQueryRequests) {
        this.queuedInvokeQueryRequests.delete(mapKey);
        rejectFn(error);
      }
      for (const [requestId, { rejectFn }] of this.executeRequestPromises) {
        this.executeRequestPromises.delete(requestId);
        rejectFn(error);
      }
      for (const [requestId, { rejectFn }] of this.resumeRequestPromises) {
        this.resumeRequestPromises.delete(requestId);
        rejectFn(error);
      }
      for (const [requestId, observer] of this.subscribeObservers) {
        this.subscribeObservers.delete(requestId);
        observer.onDisconnect(code, reason);
      }
      this.pendingCancellations.clear();
      this.cancelReconnect();
    }
    /**
     * Reject all mutation execute promises.
     * Clear active request tracking maps without cancelling or re-invoking any requests.
     */
    rejectAllMutationsOnReconnect() {
      const error = new DataConnectError(Code.OTHER, "Mutation aborted due to stream disconnect.");
      for (const [_, requests] of this.activeInvokeMutationRequests) {
        for (const request of requests) {
          const promise = this.executeRequestPromises.get(request.requestId);
          if (promise) {
            promise.rejectFn(error);
            this.executeRequestPromises.delete(request.requestId);
          }
        }
      }
      this.activeInvokeMutationRequests.clear();
    }
    /**
     * Called by concrete implementations when the stream is successfully closed, gracefully or otherwise.
     */
    onStreamClose(code, reason) {
      this.cancelClose();
      if (!this.hasActiveSubscriptions) {
        void this.cleanupAndTerminate(Code.OTHER, `Stream disconnected while idle with code ${code}: ${reason}`);
        return;
      }
      logDebug(`Stream disconnected with code ${code}: ${reason}. Attempting reconnect...`);
      this.rejectAllMutationsOnReconnect();
      this.startReconnectBackoff();
    }
    /**
     * Prepares a stream request message by adding necessary headers and metadata.
     * If this is the first message on the stream, it includes the resource name, auth token, and App Check token.
     * If the auth token has refreshed since the last message, it includes the new auth token.
     *
     * This method is called by the concrete transport implementation before sending a message.
     *
     * @returns the requestBody, with attached headers and initial request fields
     */
    prepareMessage(requestBody) {
      const preparedRequestBody = { ...requestBody };
      const headers = {};
      if (this.appId) {
        headers["x-firebase-gmpid"] = this.appId;
      }
      headers["X-Goog-Api-Client"] = getGoogApiClientValue$1(this._isUsingGen, this._callerSdkType);
      if (this.shouldIncludeAuth && this._authToken) {
        headers["X-Firebase-Auth-Token"] = this._authToken;
        this.lastSentAuthToken = this._authToken;
      }
      if (this.isFirstStreamMessage) {
        headers["X-Client-Version"] = `web/${SDK_VERSION2}`;
        if (this._appCheckToken) {
          headers["X-Firebase-AppCheck"] = this._appCheckToken;
        }
        preparedRequestBody.name = this._connectorResourcePath;
      }
      preparedRequestBody.headers = headers;
      this.isFirstStreamMessage = false;
      return preparedRequestBody;
    }
    /**
     * Sends a request message to the server via the concrete implementation.
     * Ensures the connection is ready and prepares the message before sending.
     * @returns A promise that resolves when the request message has been sent.
     */
    async sendRequestMessage(requestBody) {
      if (!this.hasWaitedForInitialAuth && this.authProvider) {
        await this.getWithAuth();
        this.hasWaitedForInitialAuth = true;
      }
      if (this.streamIsReady) {
        const prepared = this.prepareMessage(requestBody);
        return this.sendMessage(prepared);
      }
      return this.ensureConnection().then(() => {
        const prepared = this.prepareMessage(requestBody);
        return this.sendMessage(prepared);
      });
    }
    /**
     * Helper to generate a consistent string key for the request tracking maps.
     */
    getMapKey(operationName, variables) {
      const sortedVariables = this.sortObjectKeys(variables);
      return JSON.stringify({ operationName, variables: sortedVariables });
    }
    /**
     * Recursively sorts the keys of an object.
     */
    sortObjectKeys(obj) {
      if (obj === null || typeof obj !== "object" || Array.isArray(obj)) {
        return obj;
      }
      const sortedObj = {};
      Object.keys(obj).sort().forEach((key) => {
        sortedObj[key] = this.sortObjectKeys(obj[key]);
      });
      return sortedObj;
    }
    /**
     * @inheritdoc
     * @remarks
     * This method synchronously updates the request tracking data structures before sending any message.
     * If any asynchronous functionality is added to this function, it MUST be done in a way that
     * preserves the synchronous update of the tracking data structures before the method returns.
     */
    invokeQuery(queryName, variables) {
      const mapKey = this.getMapKey(queryName, variables);
      if (this.activeInvokeQueryRequests.has(mapKey)) {
        return this.queueInvokeQueryRequest(mapKey);
      }
      return this.executeOrResumeQuery(queryName, variables, mapKey);
    }
    /**
     * Queue a new query execute request to be executed after the currently active query execute
     * request resolves, and track + return a promise associated with the queued request. If there is
     * already a queued request for this mapKey, return the existing queued request's promise instead.
     */
    queueInvokeQueryRequest(mapKey) {
      const existingQueued = this.queuedInvokeQueryRequests.get(mapKey);
      if (existingQueued) {
        return existingQueued.responsePromise;
      }
      let resolveFn;
      let rejectFn;
      const responsePromise = new Promise((resolve, reject) => {
        resolveFn = resolve;
        rejectFn = reject;
      });
      this.queuedInvokeQueryRequests.set(mapKey, {
        responsePromise,
        resolveFn,
        rejectFn
      });
      return responsePromise;
    }
    /**
     * Executes or resumes a query. Does not check for any active requests which may be overwritten by
     * this request - this should be handled by the caller.
     */
    executeOrResumeQuery(queryName, variables, mapKey, queuedInvokeOperationPromise) {
      const activeSubscription = this.activeInvokeSubscribeRequests.get(mapKey);
      let resolveFn;
      let rejectFn;
      let responsePromise;
      if (queuedInvokeOperationPromise) {
        resolveFn = queuedInvokeOperationPromise.resolveFn;
        rejectFn = queuedInvokeOperationPromise.rejectFn;
        responsePromise = queuedInvokeOperationPromise.responsePromise;
      } else {
        responsePromise = new Promise((resolve, reject) => {
          resolveFn = resolve;
          rejectFn = reject;
        });
      }
      let requestId;
      let requestBody;
      if (activeSubscription) {
        requestId = activeSubscription.requestId;
        requestBody = { requestId, resume: {} };
        this.resumeRequestPromises.set(requestId, {
          responsePromise,
          resolveFn,
          rejectFn
        });
      } else {
        requestId = this.nextRequestId();
        requestBody = {
          requestId,
          execute: { operationName: queryName, variables }
        };
        this.executeRequestPromises.set(requestId, {
          responsePromise,
          resolveFn,
          rejectFn
        });
      }
      this.activeInvokeQueryRequests.set(mapKey, requestBody);
      responsePromise = responsePromise.finally(() => {
        this.onInvokeQueryRequestFulfilled(queryName, variables, mapKey, requestId);
      });
      this.sendRequestMessage(requestBody).catch((err) => {
        rejectFn(err);
      });
      return responsePromise;
    }
    /**
     * When a query invoke request is fulfilled, clean up and trigger the next queued
     * request if one exists.
     */
    onInvokeQueryRequestFulfilled(queryName, variables, mapKey, requestId) {
      this.cleanupInvokeQueryRequest(requestId, mapKey);
      const deferredCancel = this.pendingCancellations.get(requestId);
      if (deferredCancel) {
        this.pendingCancellations.delete(requestId);
        this.cancelSubscription(requestId, mapKey);
      }
      const queuedRequestPromise = this.queuedInvokeQueryRequests.get(mapKey);
      if (!queuedRequestPromise) {
        if (!this.hasActiveSubscriptions && !this.hasActiveExecuteRequests) {
          this.startIdleCloseTimeout();
        }
        return;
      }
      this.queuedInvokeQueryRequests.delete(mapKey);
      void this.executeOrResumeQuery(queryName, variables, mapKey, queuedRequestPromise);
    }
    /**
     * @inheritdoc
     * @remarks
     * This method synchronously updates the request tracking data structures before sending any message.
     * If any asynchronous functionality is added to this function, it MUST be done in a way that
     * preserves the synchronous update of the tracking data structures before the method returns.
     */
    invokeMutation(mutationName, variables) {
      const requestId = this.nextRequestId();
      const activeRequestKey = { operationName: mutationName, variables };
      const mapKey = this.getMapKey(mutationName, variables);
      const executeBody = {
        requestId,
        execute: activeRequestKey
      };
      let { responsePromise, rejectFn } = this.trackInvokeMutationRequest(requestId, mapKey, executeBody);
      responsePromise = responsePromise.finally(() => {
        this.cleanupInvokeMutationRequest(requestId, mapKey);
        if (!this.hasActiveSubscriptions && !this.hasActiveExecuteRequests) {
          this.startIdleCloseTimeout();
        }
      });
      this.sendRequestMessage(executeBody).catch((err) => {
        rejectFn(err);
      });
      return responsePromise;
    }
    /**
     * @inheritdoc
     * @remarks
     * This method synchronously updates the request tracking data structures before sending any message
     * or cancelling the closing of the stream. If any asynchronous functionality is added to this function,
     * it MUST be done in a way that preserves the synchronous update of the tracking data structures
     * before the method returns.
     */
    invokeSubscribe(observer, queryName, variables) {
      const mapKey = this.getMapKey(queryName, variables);
      const existingSubscribe = this.activeInvokeSubscribeRequests.get(mapKey);
      if (existingSubscribe) {
        const requestId = existingSubscribe.requestId;
        if (this.pendingCancellations.has(requestId)) {
          this.pendingCancellations.delete(requestId);
          this.subscribeObservers.set(requestId, observer);
        }
      } else {
        const requestId = this.nextRequestId();
        const activeRequestKey = { operationName: queryName, variables };
        const subscribeBody = {
          requestId,
          subscribe: activeRequestKey
        };
        this.trackInvokeSubscribeRequest(requestId, mapKey, subscribeBody, observer);
        this.sendRequestMessage(subscribeBody).catch((err) => {
          observer.onError(err instanceof Error ? err : new Error(String(err)));
          this.cleanupInvokeSubscribeRequest(requestId, mapKey);
          if (!this.hasActiveSubscriptions) {
            this.startIdleCloseTimeout();
          }
        });
      }
      this.cancelClose();
    }
    /**
     * @inheritdoc
     * @remarks
     * This method synchronously updates the request tracking data structures before sending any message.
     * If any asynchronous functionality is added to this function, it MUST be done in a way that
     * preserves the synchronous update of the tracking data structures before the method returns.
     */
    invokeUnsubscribe(queryName, variables) {
      const mapKey = this.getMapKey(queryName, variables);
      const subscribeRequest = this.activeInvokeSubscribeRequests.get(mapKey);
      if (!subscribeRequest) {
        return;
      }
      const requestId = subscribeRequest.requestId;
      this.subscribeObservers.delete(requestId);
      const resumePromise = this.resumeRequestPromises.get(requestId);
      if (resumePromise) {
        this.pendingCancellations.set(requestId, {
          operationName: queryName,
          variables
        });
        return;
      }
      this.cancelSubscription(requestId, mapKey);
    }
    /**
     * Cancels a subscription, cleans up the request tracking data structures, and checks to see if we
     * should close the stream due to inactivity.
     */
    cancelSubscription(requestId, mapKey) {
      this.cleanupInvokeSubscribeRequest(requestId, mapKey);
      const cancelBody = {
        requestId,
        cancel: {}
      };
      this.sendRequestMessage(cancelBody).catch((err) => {
        logError(`Stream Transport failed to send unsubscribe message: ${err}`);
      });
      if (!this.hasActiveSubscriptions) {
        this.startIdleCloseTimeout();
      }
    }
    onAuthTokenChanged(newToken) {
      const oldAuthToken = this._authToken;
      this._authToken = newToken;
      const oldAuthUid = this.authUid;
      const newAuthUid = this.authProvider?.getAuth()?.getUid();
      this.authUid = newAuthUid;
      const isInitialAuth = oldAuthUid === void 0;
      if (isInitialAuth) {
        return;
      }
      if (oldAuthToken && newToken === null || // user logged out
      !oldAuthUid && newAuthUid || // user logged in
      oldAuthUid && newAuthUid !== oldAuthUid) {
        void this.cleanupAndTerminate(Code.UNAUTHORIZED, "Stream disconnected due to auth change.");
      }
    }
    /**
     * Handle a response message from the server. Called by the connection-specific implementation after
     * it's transformed a message from the server into a {@linkcode DataConnectResponse}.
     * @param requestId the Request ID associated with this response.
     * @param response the response from the server.
     */
    async handleResponse(requestId, response) {
      if (this.executeRequestPromises.has(requestId)) {
        const { resolveFn, rejectFn } = this.executeRequestPromises.get(requestId);
        this.handleInvokeOperationResponse(resolveFn, rejectFn, response);
      } else if (this.subscribeObservers.has(requestId) || this.resumeRequestPromises.has(requestId)) {
        const observer = this.subscribeObservers.get(requestId);
        const resumePromise = this.resumeRequestPromises.get(requestId);
        if (resumePromise) {
          this.resumeRequestPromises.delete(requestId);
          const { resolveFn, rejectFn } = resumePromise;
          this.handleInvokeOperationResponse(resolveFn, rejectFn, response);
        }
        if (observer) {
          try {
            await observer.onData(response);
          } catch (e) {
            logError(`Error in observer callback: ${e}`);
          }
        }
      } else {
        logError(`Stream response contained unrecognized requestId '${requestId}'`);
      }
    }
    /**
     * Handles an invoke operation response, resolving or rejecting the promise returned to the user
     * Does not handle any cleanup for requests - this should be handled by the caller or the promise's
     * finally() block.
     */
    handleInvokeOperationResponse(resolveFn, rejectFn, response) {
      if (response.errors && response.errors.length) {
        const failureResponse = {
          errors: response.errors,
          data: response.data
        };
        const stringified = JSON.stringify(response.errors);
        rejectFn(new DataConnectOperationError("DataConnect error while performing request: " + stringified, failureResponse));
      } else {
        resolveFn(response);
      }
    }
  };
  var connectWebSocket = globalThis.WebSocket;
  var WEBSOCKET_CLOSE_CODE = 1e3;
  var WebSocketTransport = class extends AbstractDataConnectStreamTransport {
    constructor() {
      super(...arguments);
      this.decoder = void 0;
      this.connection = void 0;
      this.connectionAttempt = null;
    }
    get endpointUrl() {
      return websocketUrlBuilder({
        connector: this._connectorName,
        location: this._location,
        projectId: this._project,
        service: this._serviceName
      }, {
        host: this._host,
        sslEnabled: this._secure,
        port: this._port
      });
    }
    /**
     * Decodes a WebSocket response from a Uint8Array to a JSON object.
     * Emulator does not send messages as Uint8Arrays, but prod does.
     */
    decodeBinaryResponse(data) {
      if (!this.decoder) {
        this.decoder = new TextDecoder("utf-8");
      }
      return this.decoder.decode(data);
    }
    get streamIsReady() {
      return this.connection?.readyState === WebSocket.OPEN;
    }
    ensureConnection() {
      try {
        if (this.streamIsReady) {
          return Promise.resolve();
        }
        if (this.connectionAttempt) {
          return this.connectionAttempt;
        }
        this.connectionAttempt = new Promise((resolve, reject) => {
          if (!connectWebSocket) {
            throw new DataConnectError(Code.OTHER, "No WebSocket Implementation detected!");
          }
          const ws = new connectWebSocket(this.endpointUrl);
          this.connection = ws;
          this.connection.binaryType = "arraybuffer";
          ws.onopen = () => {
            this.isUnableToConnect = false;
            this.onConnectionReady();
            resolve();
          };
          ws.onerror = (event) => {
            this.connectionAttempt = null;
            this.isUnableToConnect = true;
            const error = new DataConnectError(Code.OTHER, `Error using WebSocket connection, closing WebSocket`);
            this.handleError(error);
            reject(error);
          };
          ws.onmessage = (ev) => this.handleWebSocketMessage(ev).catch(async (reason) => {
            this.handleError(reason);
          });
          ws.onclose = (ev) => this.handleWebsocketDisconnect(ev);
        });
        return this.connectionAttempt;
      } catch (error) {
        this.handleError(error);
        throw error;
      }
    }
    openConnection() {
      return this.ensureConnection().catch((err) => {
        throw new DataConnectError(Code.OTHER, `Failed to open connection: ${err}`);
      });
    }
    closeConnection(code, reason) {
      if (!this.connection) {
        this.connectionAttempt = null;
        return Promise.resolve();
      }
      let error;
      try {
        if (reason) {
          const MAX_BYTES = 123;
          const encoder = new TextEncoder();
          const bytes = encoder.encode(reason);
          if (bytes.length <= MAX_BYTES) {
            this.connection.close(code, reason);
          } else {
            const buf = new Uint8Array(MAX_BYTES);
            const { read } = encoder.encodeInto(reason, buf);
            const truncatedReason = reason.substring(0, read);
            this.connection.close(code, truncatedReason);
          }
        } else {
          this.connection.close(code);
        }
      } catch (e) {
        error = e;
      } finally {
        this.connection = void 0;
        this.connectionAttempt = null;
      }
      if (error) {
        return Promise.reject(error);
      }
      return Promise.resolve();
    }
    /**
     * Handle a disconnection from the server. Initiates graceful clean up and reconnection attempts.
     * @param ev the {@link CloseEvent} that closed the WebSocket.
     */
    handleWebsocketDisconnect(ev) {
      this.connection = void 0;
      this.connectionAttempt = null;
      this.onStreamClose(ev.code, ev.reason);
    }
    /**
     * Handle an error that occurred on the WebSocket. Close the connection and reject all active requests.
     */
    handleError(error) {
      logError(`DataConnect WebSocket error, closing stream: ${error}`);
      let reason = error ? String(error) : "Unknown Error";
      if (error instanceof DataConnectError) {
        reason = error.message;
      }
      void this.closeConnection(WEBSOCKET_CLOSE_CODE, reason);
    }
    sendMessage(requestBody) {
      return this.ensureConnection().then(() => {
        try {
          this.connection.send(JSON.stringify(requestBody));
          return Promise.resolve();
        } catch (err) {
          this.handleError(err);
          throw new DataConnectError(Code.OTHER, `Failed to send message: ${String(err)}`);
        }
      });
    }
    /**
     * Handles incoming WebSocket messages.
     * @param ev The {@link MessageEvent} from the WebSocket.
     */
    async handleWebSocketMessage(ev) {
      const result = this.parseWebSocketData(ev.data);
      const requestId = result.requestId;
      const response = {
        data: result.data,
        errors: result.errors,
        extensions: result.extensions || { dataConnect: [] }
      };
      await this.handleResponse(requestId, response);
    }
    /**
     * Parse a response from the server. Assert that it has a {@link DataConnectStreamResponse.requestId | requestId}.
     * @param data the message from the server to be parsed
     * @returns the parsed message as a {@link DataConnectStreamResponse}
     * @throws {DataConnectError} if parsing fails or message is malformed.
     */
    parseWebSocketData(data) {
      const dataIsString = typeof data === "string";
      let webSocketMessage;
      let result;
      try {
        if (dataIsString) {
          webSocketMessage = JSON.parse(data);
        } else {
          webSocketMessage = JSON.parse(this.decodeBinaryResponse(data));
        }
      } catch (err) {
        throw new DataConnectError(Code.OTHER, `Could not parse WebSocket message: ${err instanceof Error ? err.message : String(err)}`);
      }
      if (typeof webSocketMessage !== "object" || webSocketMessage === null) {
        throw new DataConnectError(Code.OTHER, "WebSocket message is not an object");
      }
      if (dataIsString) {
        if (!("result" in webSocketMessage)) {
          throw new DataConnectError(Code.OTHER, "WebSocket message from emulator did not include result");
        }
        if (typeof webSocketMessage.result !== "object" || webSocketMessage.result === null) {
          throw new DataConnectError(Code.OTHER, "WebSocket message result is not an object");
        }
        result = webSocketMessage.result;
      } else {
        result = webSocketMessage;
      }
      if (!("requestId" in result)) {
        throw new DataConnectError(Code.OTHER, "WebSocket message did not include requestId");
      }
      return result;
    }
  };
  var DataConnectTransportManager = class {
    constructor(options, apiKey, appId, authProvider, appCheckProvider, transportOptions, _isUsingGen = false, _callerSdkType) {
      this.options = options;
      this.apiKey = apiKey;
      this.appId = appId;
      this.authProvider = authProvider;
      this.appCheckProvider = appCheckProvider;
      this.transportOptions = transportOptions;
      this._isUsingGen = _isUsingGen;
      this._callerSdkType = _callerSdkType;
      this.isUsingEmulator = false;
      this.restTransport = new RESTTransport(options, apiKey, appId, authProvider, appCheckProvider, transportOptions, _isUsingGen, _callerSdkType);
    }
    /**
     * Initializes the stream transport if it hasn't been already.
     */
    initStreamTransport() {
      if (!this.streamTransport) {
        this.streamTransport = new WebSocketTransport(this.options, this.apiKey, this.appId, this.authProvider, this.appCheckProvider, this.transportOptions, this._isUsingGen, this._callerSdkType);
        if (this.isUsingEmulator && this.transportOptions) {
          this.streamTransport.useEmulator(this.transportOptions.host, this.transportOptions.port, this.transportOptions.sslEnabled);
        }
        this.streamTransport.onCloseCallback = () => {
          this.streamTransport = void 0;
        };
      }
      return this.streamTransport;
    }
    /**
     * Returns true if the stream is in a healthy, ready connection state and has active subscriptions.
     */
    executeShouldUseStream() {
      return !!this.streamTransport && !this.streamTransport.isPendingClose && this.streamTransport.streamIsReady && this.streamTransport.hasActiveSubscriptions && !this.streamTransport.isUnableToConnect;
    }
    /**
     * Prefer to use Streaming Transport connection when one is available.
     * @inheritdoc
     */
    invokeQuery(queryName, body) {
      if (this.executeShouldUseStream()) {
        return this.streamTransport.invokeQuery(queryName, body).catch((err) => {
          if (this.executeShouldUseStream()) {
            throw err;
          }
          return this.restTransport.invokeQuery(queryName, body);
        });
      }
      return this.restTransport.invokeQuery(queryName, body);
    }
    /**
     * Prefer to use Streaming Transport connection when one is available.
     * @inheritdoc
     */
    invokeMutation(queryName, body) {
      if (this.executeShouldUseStream()) {
        return this.streamTransport.invokeMutation(queryName, body).catch((err) => {
          if (this.executeShouldUseStream()) {
            throw err;
          }
          return this.restTransport.invokeMutation(queryName, body);
        });
      }
      return this.restTransport.invokeMutation(queryName, body);
    }
    invokeSubscribe(observer, queryName, body) {
      const streamTransport = this.initStreamTransport();
      if (streamTransport.isUnableToConnect) {
        throw new DataConnectError(Code.OTHER, "Unable to connect streaming connection to server. Subscriptions are unavailable.");
      }
      streamTransport.invokeSubscribe(observer, queryName, body);
    }
    invokeUnsubscribe(queryName, body) {
      if (this.streamTransport) {
        this.streamTransport.invokeUnsubscribe(queryName, body);
      }
    }
    useEmulator(host, port, sslEnabled) {
      this.isUsingEmulator = true;
      this.transportOptions = { host, port, sslEnabled };
      this.restTransport.useEmulator(host, port, sslEnabled);
      if (this.streamTransport) {
        this.streamTransport.useEmulator(host, port, sslEnabled);
      }
    }
    onAuthTokenChanged(token) {
      this.restTransport.onAuthTokenChanged(token);
      if (this.streamTransport) {
        this.streamTransport.onAuthTokenChanged(token);
      }
    }
    _setCallerSdkType(callerSdkType) {
      this._callerSdkType = callerSdkType;
      this.restTransport._setCallerSdkType(callerSdkType);
      if (this.streamTransport) {
        this.streamTransport._setCallerSdkType(callerSdkType);
      }
    }
  };
  function mutationRef(dcInstance, mutationName, variables) {
    dcInstance.setInitialized();
    const ref = {
      dataConnect: dcInstance,
      name: mutationName,
      refType: MUTATION_STR,
      variables
    };
    return ref;
  }
  var MutationManager = class {
    constructor(_transport) {
      this._transport = _transport;
      this._inflight = [];
    }
    executeMutation(mutationRef2) {
      const result = this._transport.invokeMutation(mutationRef2.name, mutationRef2.variables);
      const withRefPromise = result.then((res) => {
        const obj = {
          ...res,
          // Double check that the result is result.data, not just result
          source: SOURCE_SERVER,
          ref: mutationRef2,
          fetchTime: Date.now().toLocaleString()
        };
        return obj;
      });
      this._inflight.push(result);
      const removePromise = () => this._inflight = this._inflight.filter((promise) => promise !== result);
      result.then(removePromise, removePromise);
      return withRefPromise;
    }
  };
  function executeMutation(mutationRef2) {
    return mutationRef2.dataConnect._mutationManager.executeMutation(mutationRef2);
  }
  var FIREBASE_DATA_CONNECT_EMULATOR_HOST_VAR = "FIREBASE_DATA_CONNECT_EMULATOR_HOST";
  function parseOptions(fullHost) {
    const [protocol, hostName] = fullHost.split("://");
    const isSecure = protocol === "https";
    const [host, portAsString] = hostName.split(":");
    const port = Number(portAsString);
    return { host, port, sslEnabled: isSecure };
  }
  var DataConnect = class {
    // @internal
    constructor(app2, dataConnectOptions, _authProvider, _appCheckProvider) {
      this.app = app2;
      this.dataConnectOptions = dataConnectOptions;
      this._authProvider = _authProvider;
      this._appCheckProvider = _appCheckProvider;
      this.isEmulator = false;
      this._initialized = false;
      this._isUsingGeneratedSdk = false;
      this._callerSdkType = CallerSdkTypeEnum.Base;
      if (typeof process !== "undefined" && process.env) {
        const host = process.env[FIREBASE_DATA_CONNECT_EMULATOR_HOST_VAR];
        if (host) {
          logDebug("Found custom host. Using emulator");
          this.isEmulator = true;
          this._transportOptions = parseOptions(host);
        }
      }
    }
    /**
     * @internal
     */
    getCache() {
      return this.cache;
    }
    // @internal
    _useGeneratedSdk() {
      if (!this._isUsingGeneratedSdk) {
        this._isUsingGeneratedSdk = true;
      }
    }
    _setCallerSdkType(callerSdkType) {
      this._callerSdkType = callerSdkType;
      if (this._initialized) {
        this._transport._setCallerSdkType(callerSdkType);
      }
    }
    _delete() {
      _removeServiceInstance(this.app, "data-connect", JSON.stringify(this.getSettings()));
      return Promise.resolve();
    }
    // @internal
    getSettings() {
      const copy = JSON.parse(JSON.stringify(this.dataConnectOptions));
      delete copy.projectId;
      return copy;
    }
    /**
     * @internal
     */
    setCacheSettings(cacheSettings) {
      this._cacheSettings = cacheSettings;
    }
    // @internal
    setInitialized() {
      if (this._initialized) {
        return;
      }
      if (this._transportClass === void 0) {
        logDebug("transportClass not provided. Defaulting to DataConnectTransportManager.");
        this._transportClass = DataConnectTransportManager;
      }
      this._authTokenProvider = new FirebaseAuthProvider(this.app.name, this.app.options, this._authProvider);
      const connectorConfig2 = {
        connector: this.dataConnectOptions.connector,
        service: this.dataConnectOptions.service,
        location: this.dataConnectOptions.location
      };
      if (this._cacheSettings) {
        this.cache = new DataConnectCache(this._authTokenProvider, this.app.options.projectId, connectorConfig2, this._transportOptions?.host || PROD_HOST, this._cacheSettings);
      }
      if (this._appCheckProvider) {
        this._appCheckTokenProvider = new AppCheckTokenProvider(this.app, this._appCheckProvider);
      }
      this._transport = new this._transportClass(this.dataConnectOptions, this.app.options.apiKey, this.app.options.appId, this._authTokenProvider, this._appCheckTokenProvider, void 0, this._isUsingGeneratedSdk, this._callerSdkType);
      if (this._transportOptions) {
        this._transport.useEmulator(this._transportOptions.host, this._transportOptions.port, this._transportOptions.sslEnabled);
      }
      this._queryManager = new QueryManager(this._transport, this, this.cache);
      this._mutationManager = new MutationManager(this._transport);
      this._initialized = true;
    }
    // @internal
    enableEmulator(transportOptions) {
      if (this._transportOptions && this._initialized && !areTransportOptionsEqual(this._transportOptions, transportOptions)) {
        logError("enableEmulator called after initialization");
        throw new DataConnectError(Code.ALREADY_INITIALIZED, "DataConnect instance already initialized!");
      }
      this._transportOptions = transportOptions;
      this.isEmulator = true;
    }
  };
  function areTransportOptionsEqual(transportOptions1, transportOptions2) {
    return transportOptions1.host === transportOptions2.host && transportOptions1.port === transportOptions2.port && transportOptions1.sslEnabled === transportOptions2.sslEnabled;
  }
  function getDataConnect(appOrConnectorConfig, settingsOrConnectorConfig, settings) {
    let app2;
    let connectorConfig2;
    let realSettings;
    if ("location" in appOrConnectorConfig) {
      connectorConfig2 = appOrConnectorConfig;
      app2 = getApp();
      realSettings = settingsOrConnectorConfig;
    } else {
      app2 = appOrConnectorConfig;
      connectorConfig2 = settingsOrConnectorConfig;
      realSettings = settings;
    }
    if (!app2 || Object.keys(app2).length === 0) {
      app2 = getApp();
    }
    const serializedOptions = {
      ...connectorConfig2,
      projectId: app2.options.projectId
    };
    const sortedSerialized = Object.fromEntries(Object.entries(serializedOptions).sort());
    const provider = _getProvider(app2, "data-connect");
    const identifier = JSON.stringify(sortedSerialized);
    if (provider.isInitialized(identifier)) {
      const dcInstance = provider.getImmediate({ identifier });
      const options = provider.getOptions(identifier);
      const optionsValid = Object.keys(options).length > 0;
      if (optionsValid) {
        logDebug("Re-using cached instance");
        return dcInstance;
      }
    }
    validateDCOptions(connectorConfig2);
    logDebug("Creating new DataConnect instance");
    const dataConnect2 = provider.initialize({
      instanceIdentifier: identifier,
      options: Object.fromEntries(Object.entries({
        ...sortedSerialized
      }).sort())
    });
    if (realSettings?.cacheSettings) {
      dataConnect2.setCacheSettings(realSettings.cacheSettings);
    }
    return dataConnect2;
  }
  function validateDCOptions(dcOptions) {
    const fields = ["connector", "location", "service"];
    if (!dcOptions) {
      throw new DataConnectError(Code.INVALID_ARGUMENT, "DC Option Required");
    }
    fields.forEach((field) => {
      if (dcOptions[field] === null || dcOptions[field] === void 0) {
        throw new DataConnectError(Code.INVALID_ARGUMENT, `${field} Required`);
      }
    });
    return true;
  }
  function registerDataConnect(variant) {
    setSDKVersion(SDK_VERSION);
    _registerComponent(new Component(
      "data-connect",
      (container, { instanceIdentifier: connectorConfigStr, options }) => {
        const app2 = container.getProvider("app").getImmediate();
        const authProvider = container.getProvider("auth-internal");
        const appCheckProvider = container.getProvider("app-check-internal");
        let newOpts = options;
        if (connectorConfigStr) {
          newOpts = {
            ...JSON.parse(connectorConfigStr),
            ...newOpts
          };
        }
        if (!app2.options.projectId) {
          throw new DataConnectError(Code.INVALID_ARGUMENT, "Project ID must be provided. Did you pass in a proper projectId to initializeApp?");
        }
        return new DataConnect(app2, { ...newOpts, projectId: app2.options.projectId }, authProvider, appCheckProvider);
      },
      "PUBLIC"
      /* ComponentType.PUBLIC */
    ).setMultipleInstances(true));
    registerVersion(name3, version3, variant);
    registerVersion(name3, version3, "esm2020");
  }
  function validateArgs(connectorConfig2, dcOrVars, vars, variablesRequired) {
    let dcInstance;
    let realVars;
    const dcFirstArg = dcOrVars && "enableEmulator" in dcOrVars;
    if (dcFirstArg) {
      dcInstance = dcOrVars;
      realVars = vars;
    } else {
      dcInstance = getDataConnect(connectorConfig2);
      realVars = dcOrVars;
    }
    if (!dcInstance || !realVars && variablesRequired) {
      throw new DataConnectError(Code.INVALID_ARGUMENT, "Variables required.");
    }
    return { dc: dcInstance, vars: realVars };
  }
  registerDataConnect();

  // sajha-morcha-main/assets/dataconnect/esm/index.esm.js
  var connectorConfig = {
    connector: "example",
    service: "sajha-morcha-main",
    location: "us-east4"
  };
  var createMemberApplicationRef = (dcOrVars, vars) => {
    const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
    dcInstance._useGeneratedSdk();
    return mutationRef(dcInstance, "CreateMemberApplication", inputVars);
  };
  createMemberApplicationRef.operationName = "CreateMemberApplication";
  function createMemberApplication(dcOrVars, vars) {
    const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
    return executeMutation(createMemberApplicationRef(dcInstance, inputVars));
  }

  // sajha-morcha-main/assets/member-form-submit.js
  var app = initializeApp({
    apiKey: "AIzaSyCS7vefeziP8ClNu3PuZC4cbynqNVMBV-E",
    authDomain: "sajha-morcha.firebaseapp.com",
    projectId: "sajha-morcha",
    storageBucket: "sajha-morcha.firebasestorage.app",
    messagingSenderId: "877045345739",
    appId: "1:877045345739:web:187059d601d5568e92da4e"
  });
  var dataConnect = getDataConnect(connectorConfig);
  window.submitMemberApplication = async function submitMemberApplication(variables) {
    await createMemberApplication(dataConnect, variables);
  };
})();
/*! Bundled license information:

@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/logger/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
@firebase/component/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/data-connect/dist/index.esm.js:
@firebase/data-connect/dist/index.esm.js:
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/data-connect/dist/index.esm.js:
@firebase/data-connect/dist/index.esm.js:
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/data-connect/dist/index.esm.js:
@firebase/data-connect/dist/index.esm.js:
@firebase/data-connect/dist/index.esm.js:
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/data-connect/dist/index.esm.js:
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
*/
