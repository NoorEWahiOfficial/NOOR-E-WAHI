// \0rolldown/runtime.js
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts).catch(() => {});
	}
})();
// node_modules/scheduler/cjs/scheduler.production.js
/**
* @license React
* scheduler.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_scheduler_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	function push(heap, node) {
		var index = heap.length;
		heap.push(node);
		a: for (; 0 < index;) {
			var parentIndex = index - 1 >>> 1, parent = heap[parentIndex];
			if (0 < compare(parent, node)) heap[parentIndex] = node, heap[index] = parent, index = parentIndex;
			else break a;
		}
	}
	function peek(heap) {
		return 0 === heap.length ? null : heap[0];
	}
	function pop(heap) {
		if (0 === heap.length) return null;
		var first = heap[0], last = heap.pop();
		if (last !== first) {
			heap[0] = last;
			a: for (var index = 0, length = heap.length, halfLength = length >>> 1; index < halfLength;) {
				var leftIndex = 2 * (index + 1) - 1, left = heap[leftIndex], rightIndex = leftIndex + 1, right = heap[rightIndex];
				if (0 > compare(left, last)) rightIndex < length && 0 > compare(right, left) ? (heap[index] = right, heap[rightIndex] = last, index = rightIndex) : (heap[index] = left, heap[leftIndex] = last, index = leftIndex);
				else if (rightIndex < length && 0 > compare(right, last)) heap[index] = right, heap[rightIndex] = last, index = rightIndex;
				else break a;
			}
		}
		return first;
	}
	function compare(a, b) {
		var diff = a.sortIndex - b.sortIndex;
		return 0 !== diff ? diff : a.id - b.id;
	}
	exports.unstable_now = void 0;
	if ("object" === typeof performance && "function" === typeof performance.now) {
		var localPerformance = performance;
		exports.unstable_now = function() {
			return localPerformance.now();
		};
	} else {
		var localDate = Date, initialTime = localDate.now();
		exports.unstable_now = function() {
			return localDate.now() - initialTime;
		};
	}
	var taskQueue = [], timerQueue = [], taskIdCounter = 1, currentTask = null, currentPriorityLevel = 3, isPerformingWork = !1, isHostCallbackScheduled = !1, isHostTimeoutScheduled = !1, needsPaint = !1, localSetTimeout = "function" === typeof setTimeout ? setTimeout : null, localClearTimeout = "function" === typeof clearTimeout ? clearTimeout : null, localSetImmediate = "undefined" !== typeof setImmediate ? setImmediate : null;
	function advanceTimers(currentTime) {
		for (var timer = peek(timerQueue); null !== timer;) {
			if (null === timer.callback) pop(timerQueue);
			else if (timer.startTime <= currentTime) pop(timerQueue), timer.sortIndex = timer.expirationTime, push(taskQueue, timer);
			else break;
			timer = peek(timerQueue);
		}
	}
	function handleTimeout(currentTime) {
		isHostTimeoutScheduled = !1;
		advanceTimers(currentTime);
		if (!isHostCallbackScheduled) if (null !== peek(taskQueue)) isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline());
		else {
			var firstTimer = peek(timerQueue);
			null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
		}
	}
	var isMessageLoopRunning = !1, taskTimeoutID = -1, frameInterval = 5, startTime = -1;
	function shouldYieldToHost() {
		return needsPaint ? !0 : exports.unstable_now() - startTime < frameInterval ? !1 : !0;
	}
	function performWorkUntilDeadline() {
		needsPaint = !1;
		if (isMessageLoopRunning) {
			var currentTime = exports.unstable_now();
			startTime = currentTime;
			var hasMoreWork = !0;
			try {
				a: {
					isHostCallbackScheduled = !1;
					isHostTimeoutScheduled && (isHostTimeoutScheduled = !1, localClearTimeout(taskTimeoutID), taskTimeoutID = -1);
					isPerformingWork = !0;
					var previousPriorityLevel = currentPriorityLevel;
					try {
						b: {
							advanceTimers(currentTime);
							for (currentTask = peek(taskQueue); null !== currentTask && !(currentTask.expirationTime > currentTime && shouldYieldToHost());) {
								var callback = currentTask.callback;
								if ("function" === typeof callback) {
									currentTask.callback = null;
									currentPriorityLevel = currentTask.priorityLevel;
									var continuationCallback = callback(currentTask.expirationTime <= currentTime);
									currentTime = exports.unstable_now();
									if ("function" === typeof continuationCallback) {
										currentTask.callback = continuationCallback;
										advanceTimers(currentTime);
										hasMoreWork = !0;
										break b;
									}
									currentTask === peek(taskQueue) && pop(taskQueue);
									advanceTimers(currentTime);
								} else pop(taskQueue);
								currentTask = peek(taskQueue);
							}
							if (null !== currentTask) hasMoreWork = !0;
							else {
								var firstTimer = peek(timerQueue);
								null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
								hasMoreWork = !1;
							}
						}
						break a;
					} finally {
						currentTask = null, currentPriorityLevel = previousPriorityLevel, isPerformingWork = !1;
					}
					hasMoreWork = void 0;
				}
			} finally {
				hasMoreWork ? schedulePerformWorkUntilDeadline() : isMessageLoopRunning = !1;
			}
		}
	}
	var schedulePerformWorkUntilDeadline;
	if ("function" === typeof localSetImmediate) schedulePerformWorkUntilDeadline = function() {
		localSetImmediate(performWorkUntilDeadline);
	};
	else if ("undefined" !== typeof MessageChannel) {
		var channel = new MessageChannel(), port = channel.port2;
		channel.port1.onmessage = performWorkUntilDeadline;
		schedulePerformWorkUntilDeadline = function() {
			port.postMessage(null);
		};
	} else schedulePerformWorkUntilDeadline = function() {
		localSetTimeout(performWorkUntilDeadline, 0);
	};
	function requestHostTimeout(callback, ms) {
		taskTimeoutID = localSetTimeout(function() {
			callback(exports.unstable_now());
		}, ms);
	}
	exports.unstable_IdlePriority = 5;
	exports.unstable_ImmediatePriority = 1;
	exports.unstable_LowPriority = 4;
	exports.unstable_NormalPriority = 3;
	exports.unstable_Profiling = null;
	exports.unstable_UserBlockingPriority = 2;
	exports.unstable_cancelCallback = function(task) {
		task.callback = null;
	};
	exports.unstable_forceFrameRate = function(fps) {
		0 > fps || 125 < fps ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : frameInterval = 0 < fps ? Math.floor(1e3 / fps) : 5;
	};
	exports.unstable_getCurrentPriorityLevel = function() {
		return currentPriorityLevel;
	};
	exports.unstable_next = function(eventHandler) {
		switch (currentPriorityLevel) {
			case 1:
			case 2:
			case 3:
				var priorityLevel = 3;
				break;
			default: priorityLevel = currentPriorityLevel;
		}
		var previousPriorityLevel = currentPriorityLevel;
		currentPriorityLevel = priorityLevel;
		try {
			return eventHandler();
		} finally {
			currentPriorityLevel = previousPriorityLevel;
		}
	};
	exports.unstable_requestPaint = function() {
		needsPaint = !0;
	};
	exports.unstable_runWithPriority = function(priorityLevel, eventHandler) {
		switch (priorityLevel) {
			case 1:
			case 2:
			case 3:
			case 4:
			case 5: break;
			default: priorityLevel = 3;
		}
		var previousPriorityLevel = currentPriorityLevel;
		currentPriorityLevel = priorityLevel;
		try {
			return eventHandler();
		} finally {
			currentPriorityLevel = previousPriorityLevel;
		}
	};
	exports.unstable_scheduleCallback = function(priorityLevel, callback, options) {
		var currentTime = exports.unstable_now();
		"object" === typeof options && null !== options ? (options = options.delay, options = "number" === typeof options && 0 < options ? currentTime + options : currentTime) : options = currentTime;
		switch (priorityLevel) {
			case 1:
				var timeout = -1;
				break;
			case 2:
				timeout = 250;
				break;
			case 5:
				timeout = 0x3fffffff;
				break;
			case 4:
				timeout = 1e4;
				break;
			default: timeout = 5e3;
		}
		timeout = options + timeout;
		priorityLevel = {
			id: taskIdCounter++,
			callback,
			priorityLevel,
			startTime: options,
			expirationTime: timeout,
			sortIndex: -1
		};
		options > currentTime ? (priorityLevel.sortIndex = options, push(timerQueue, priorityLevel), null === peek(taskQueue) && priorityLevel === peek(timerQueue) && (isHostTimeoutScheduled ? (localClearTimeout(taskTimeoutID), taskTimeoutID = -1) : isHostTimeoutScheduled = !0, requestHostTimeout(handleTimeout, options - currentTime))) : (priorityLevel.sortIndex = timeout, push(taskQueue, priorityLevel), isHostCallbackScheduled || isPerformingWork || (isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline())));
		return priorityLevel;
	};
	exports.unstable_shouldYield = shouldYieldToHost;
	exports.unstable_wrapCallback = function(callback) {
		var parentPriorityLevel = currentPriorityLevel;
		return function() {
			var previousPriorityLevel = currentPriorityLevel;
			currentPriorityLevel = parentPriorityLevel;
			try {
				return callback.apply(this, arguments);
			} finally {
				currentPriorityLevel = previousPriorityLevel;
			}
		};
	};
}));
// node_modules/scheduler/index.js
var require_scheduler = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_scheduler_production();
}));
// node_modules/react/cjs/react.production.js
/**
* @license React
* react.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var ReactNoopUpdateQueue = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, assign = Object.assign, emptyObject = {};
	function Component(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	Component.prototype.isReactComponent = {};
	Component.prototype.setState = function(partialState, callback) {
		if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, partialState, callback, "setState");
	};
	Component.prototype.forceUpdate = function(callback) {
		this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
	};
	function ComponentDummy() {}
	ComponentDummy.prototype = Component.prototype;
	function PureComponent(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
	pureComponentPrototype.constructor = PureComponent;
	assign(pureComponentPrototype, Component.prototype);
	pureComponentPrototype.isPureReactComponent = !0;
	var isArrayImpl = Array.isArray;
	function noop() {}
	var ReactSharedInternals = {
		H: null,
		A: null,
		T: null,
		S: null
	}, hasOwnProperty = Object.prototype.hasOwnProperty;
	function ReactElement(type, key, props) {
		var refProp = props.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== refProp ? refProp : null,
			props
		};
	}
	function cloneAndReplaceKey(oldElement, newKey) {
		return ReactElement(oldElement.type, newKey, oldElement.props);
	}
	function isValidElement(object) {
		return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
	}
	function escape(key) {
		var escaperLookup = {
			"=": "=0",
			":": "=2"
		};
		return "$" + key.replace(/[=:]/g, function(match) {
			return escaperLookup[match];
		});
	}
	var userProvidedKeyEscapeRegex = /\/+/g;
	function getElementKey(element, index) {
		return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
	}
	function resolveThenable(thenable) {
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected": throw thenable.reason;
			default: switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
				"pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
			}, function(error) {
				"pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			})), thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected": throw thenable.reason;
			}
		}
		throw thenable;
	}
	function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
		var type = typeof children;
		if ("undefined" === type || "boolean" === type) children = null;
		var invokeCallback = !1;
		if (null === children) invokeCallback = !0;
		else switch (type) {
			case "bigint":
			case "string":
			case "number":
				invokeCallback = !0;
				break;
			case "object": switch (children.$$typeof) {
				case REACT_ELEMENT_TYPE:
				case REACT_PORTAL_TYPE:
					invokeCallback = !0;
					break;
				case REACT_LAZY_TYPE: return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
			}
		}
		if (invokeCallback) return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
			return c;
		})) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(callback, escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + invokeCallback)), array.push(callback)), 1;
		invokeCallback = 0;
		var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
		if (isArrayImpl(children)) for (var i = 0; i < children.length; i++) nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if (i = getIteratorFn(children), "function" === typeof i) for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done;) nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if ("object" === type) {
			if ("function" === typeof children.then) return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
			array = String(children);
			throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
		}
		return invokeCallback;
	}
	function mapChildren(children, func, context) {
		if (null == children) return children;
		var result = [], count = 0;
		mapIntoArray(children, result, "", "", function(child) {
			return func.call(context, child, count++);
		});
		return result;
	}
	function lazyInitializer(payload) {
		if (-1 === payload._status) {
			var thenable = (0, payload._result)();
			thenable.then(function(moduleObject) {
				if (0 === payload._status || -1 === payload._status) payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
			}, function(error) {
				if (0 === payload._status || -1 === payload._status) payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			});
			-1 === payload._status && (payload._status = 0, payload._result = thenable);
		}
		if (1 === payload._status) return payload._result.default;
		throw payload._result;
	}
	var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
		if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
			var event = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
				error
			});
			if (!window.dispatchEvent(event)) return;
		} else if ("object" === typeof process && "function" === typeof process.emit) {
			process.emit("uncaughtException", error);
			return;
		}
		console.error(error);
	};
	function startTransition(scope) {
		var prevTransition = ReactSharedInternals.T, currentTransition = {};
		currentTransition.types = null !== prevTransition ? prevTransition.types : null;
		ReactSharedInternals.T = currentTransition;
		try {
			var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
			null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
			"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
		} catch (error) {
			reportGlobalError(error);
		} finally {
			null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
		}
	}
	function addTransitionType(type) {
		var transition = ReactSharedInternals.T;
		if (null !== transition) {
			var transitionTypes = transition.types;
			null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
		} else startTransition(addTransitionType.bind(null, type));
	}
	var Children = {
		map: mapChildren,
		forEach: function(children, forEachFunc, forEachContext) {
			mapChildren(children, function() {
				forEachFunc.apply(this, arguments);
			}, forEachContext);
		},
		count: function(children) {
			var n = 0;
			mapChildren(children, function() {
				n++;
			});
			return n;
		},
		toArray: function(children) {
			return mapChildren(children, function(child) {
				return child;
			}) || [];
		},
		only: function(children) {
			if (!isValidElement(children)) throw Error("React.Children.only expected to receive a single React element child.");
			return children;
		}
	};
	exports.Activity = REACT_ACTIVITY_TYPE;
	exports.Children = Children;
	exports.Component = Component;
	exports.Fragment = REACT_FRAGMENT_TYPE;
	exports.Profiler = REACT_PROFILER_TYPE;
	exports.PureComponent = PureComponent;
	exports.StrictMode = REACT_STRICT_MODE_TYPE;
	exports.Suspense = REACT_SUSPENSE_TYPE;
	exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
	exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
	exports.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(size) {
			return ReactSharedInternals.H.useMemoCache(size);
		}
	};
	exports.addTransitionType = addTransitionType;
	exports.cache = function(fn) {
		return function() {
			return fn.apply(null, arguments);
		};
	};
	exports.cacheSignal = function() {
		return null;
	};
	exports.cloneElement = function(element, config, children) {
		if (null === element || void 0 === element) throw Error("The argument must be a React element, but you passed " + element + ".");
		var props = assign({}, element.props), key = element.key;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
		var propName = arguments.length - 2;
		if (1 === propName) props.children = children;
		else if (1 < propName) {
			for (var childArray = Array(propName), i = 0; i < propName; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		return ReactElement(element.type, key, props);
	};
	exports.createContext = function(defaultValue) {
		defaultValue = {
			$$typeof: REACT_CONTEXT_TYPE,
			_currentValue: defaultValue,
			_currentValue2: defaultValue,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		};
		defaultValue.Provider = defaultValue;
		defaultValue.Consumer = {
			$$typeof: REACT_CONSUMER_TYPE,
			_context: defaultValue
		};
		return defaultValue;
	};
	exports.createElement = function(type, config, children) {
		var propName, props = {}, key = null;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
		var childrenLength = arguments.length - 2;
		if (1 === childrenLength) props.children = children;
		else if (1 < childrenLength) {
			for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		if (type && type.defaultProps) for (propName in childrenLength = type.defaultProps, childrenLength) void 0 === props[propName] && (props[propName] = childrenLength[propName]);
		return ReactElement(type, key, props);
	};
	exports.createRef = function() {
		return { current: null };
	};
	exports.forwardRef = function(render) {
		return {
			$$typeof: REACT_FORWARD_REF_TYPE,
			render
		};
	};
	exports.isValidElement = isValidElement;
	exports.lazy = function(ctor) {
		return {
			$$typeof: REACT_LAZY_TYPE,
			_payload: {
				_status: -1,
				_result: ctor
			},
			_init: lazyInitializer
		};
	};
	exports.memo = function(type, compare) {
		return {
			$$typeof: REACT_MEMO_TYPE,
			type,
			compare: void 0 === compare ? null : compare
		};
	};
	exports.startTransition = startTransition;
	exports.unstable_useCacheRefresh = function() {
		return ReactSharedInternals.H.useCacheRefresh();
	};
	exports.use = function(usable) {
		return ReactSharedInternals.H.use(usable);
	};
	exports.useActionState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useActionState(action, initialState, permalink);
	};
	exports.useCallback = function(callback, deps) {
		return ReactSharedInternals.H.useCallback(callback, deps);
	};
	exports.useContext = function(Context) {
		return ReactSharedInternals.H.useContext(Context);
	};
	exports.useDebugValue = function() {};
	exports.useDeferredValue = function(value, initialValue) {
		return ReactSharedInternals.H.useDeferredValue(value, initialValue);
	};
	exports.useEffect = function(create, deps) {
		return ReactSharedInternals.H.useEffect(create, deps);
	};
	exports.useEffectEvent = function(callback) {
		return ReactSharedInternals.H.useEffectEvent(callback);
	};
	exports.useId = function() {
		return ReactSharedInternals.H.useId();
	};
	exports.useImperativeHandle = function(ref, create, deps) {
		return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
	};
	exports.useInsertionEffect = function(create, deps) {
		return ReactSharedInternals.H.useInsertionEffect(create, deps);
	};
	exports.useLayoutEffect = function(create, deps) {
		return ReactSharedInternals.H.useLayoutEffect(create, deps);
	};
	exports.useMemo = function(create, deps) {
		return ReactSharedInternals.H.useMemo(create, deps);
	};
	exports.useOptimistic = function(passthrough, reducer) {
		return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
	};
	exports.useReducer = function(reducer, initialArg, init) {
		return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
	};
	exports.useRef = function(initialValue) {
		return ReactSharedInternals.H.useRef(initialValue);
	};
	exports.useState = function(initialState) {
		return ReactSharedInternals.H.useState(initialState);
	};
	exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
		return ReactSharedInternals.H.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
	};
	exports.useTransition = function() {
		return ReactSharedInternals.H.useTransition();
	};
	exports.version = "19.3.1";
}));
// node_modules/react/index.js
var require_react = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_react_production();
}));
// node_modules/react-dom/cjs/react-dom.production.js
/**
* @license React
* react-dom.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_dom_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var React = require_react();
	function formatProdErrorMessage(code) {
		var url = "https://react.dev/errors/" + code;
		if (1 < arguments.length) {
			url += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var i = 2; i < arguments.length; i++) url += "&args[]=" + encodeURIComponent(arguments[i]);
		}
		return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function noop() {}
	var Internals = {
		d: {
			f: noop,
			r: function() {
				throw Error(formatProdErrorMessage(522));
			},
			D: noop,
			C: noop,
			L: noop,
			m: noop,
			X: noop,
			S: noop,
			M: noop
		},
		p: 0,
		findDOMNode: null
	}, REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable"), REACT_OPTIMISTIC_KEY = Symbol.for("react.optimistic_key");
	function createPortal$1(children, containerInfo, implementation) {
		var key = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
		return {
			$$typeof: REACT_PORTAL_TYPE,
			key: null == key ? null : key === REACT_OPTIMISTIC_KEY ? REACT_OPTIMISTIC_KEY : "" + key,
			children,
			containerInfo,
			implementation
		};
	}
	var ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function getCrossOriginStringAs(as, input) {
		if ("font" === as) return "";
		if ("string" === typeof input) return "use-credentials" === input ? input : "";
	}
	exports.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Internals;
	exports.browser = function(reason) {
		return {
			$$typeof: REACT_RECOVERABLE_TYPE,
			_reason: reason
		};
	};
	exports.createPortal = function(children, container) {
		var key = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
		if (!container || 1 !== container.nodeType && 9 !== container.nodeType && 11 !== container.nodeType) throw Error(formatProdErrorMessage(299));
		return createPortal$1(children, container, null, key);
	};
	exports.flushSync = function(fn) {
		var previousTransition = ReactSharedInternals.T, previousUpdatePriority = Internals.p;
		try {
			if (ReactSharedInternals.T = null, Internals.p = 2, fn) return fn();
		} finally {
			ReactSharedInternals.T = previousTransition, Internals.p = previousUpdatePriority, Internals.d.f();
		}
	};
	exports.preconnect = function(href, options) {
		"string" === typeof href && (options ? (options = options.crossOrigin, options = "string" === typeof options ? "use-credentials" === options ? options : "" : void 0) : options = null, Internals.d.C(href, options));
	};
	exports.prefetchDNS = function(href) {
		"string" === typeof href && Internals.d.D(href);
	};
	exports.preinit = function(href, options) {
		if ("string" === typeof href && options && "string" === typeof options.as) {
			var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin), integrity = "string" === typeof options.integrity ? options.integrity : void 0, fetchPriority = "string" === typeof options.fetchPriority ? options.fetchPriority : void 0;
			"style" === as ? Internals.d.S(href, "string" === typeof options.precedence ? options.precedence : void 0, {
				crossOrigin,
				integrity,
				fetchPriority
			}) : "script" === as && Internals.d.X(href, {
				crossOrigin,
				integrity,
				fetchPriority,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0
			});
		}
	};
	exports.preinitModule = function(href, options) {
		if ("string" === typeof href) if ("object" === typeof options && null !== options) {
			if (null == options.as || "script" === options.as) {
				var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
				Internals.d.M(href, {
					crossOrigin,
					integrity: "string" === typeof options.integrity ? options.integrity : void 0,
					nonce: "string" === typeof options.nonce ? options.nonce : void 0,
					fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
				});
			}
		} else options ?? Internals.d.M(href);
	};
	exports.preload = function(href, options) {
		if ("string" === typeof href && "object" === typeof options && null !== options && "string" === typeof options.as) {
			var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin);
			Internals.d.L(href, as, {
				crossOrigin,
				integrity: "string" === typeof options.integrity ? options.integrity : void 0,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0,
				type: "string" === typeof options.type ? options.type : void 0,
				fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0,
				referrerPolicy: "string" === typeof options.referrerPolicy ? options.referrerPolicy : void 0,
				imageSrcSet: "string" === typeof options.imageSrcSet ? options.imageSrcSet : void 0,
				imageSizes: "string" === typeof options.imageSizes ? options.imageSizes : void 0,
				media: "string" === typeof options.media ? options.media : void 0
			});
		}
	};
	exports.preloadModule = function(href, options) {
		if ("string" === typeof href) if (options) {
			var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
			Internals.d.m(href, {
				as: "string" === typeof options.as && "script" !== options.as ? options.as : void 0,
				crossOrigin,
				integrity: "string" === typeof options.integrity ? options.integrity : void 0,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0,
				fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
			});
		} else Internals.d.m(href);
	};
	exports.requestFormReset = function(form) {
		Internals.d.r(form);
	};
	exports.unstable_batchedUpdates = function(fn, a) {
		return fn(a);
	};
	exports.useFormState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useFormState(action, initialState, permalink);
	};
	exports.useFormStatus = function() {
		return ReactSharedInternals.H.useHostTransitionStatus();
	};
	exports.version = "19.3.1";
}));
// node_modules/react-dom/index.js
var require_react_dom = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function checkDCE() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") return;
		try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
		} catch (err) {
			console.error(err);
		}
	}
	checkDCE();
	module.exports = require_react_dom_production();
}));
// node_modules/react-dom/cjs/react-dom-client.production.js
/**
* @license React
* react-dom-client.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_dom_client_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scheduler = require_scheduler(), React = require_react(), ReactDOM = require_react_dom();
	function formatProdErrorMessage(code) {
		var url = "https://react.dev/errors/" + code;
		if (1 < arguments.length) {
			url += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var i = 2; i < arguments.length; i++) url += "&args[]=" + encodeURIComponent(arguments[i]);
		}
		return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function isValidContainer(node) {
		return !(!node || 1 !== node.nodeType && 9 !== node.nodeType && 11 !== node.nodeType);
	}
	function getNearestMountedFiber(fiber) {
		for (var node = fiber, nextNode = node; nextNode && !nextNode.alternate;) node = nextNode, 0 !== (node.flags & 4098) && (fiber = node.return), nextNode = node.return;
		for (; node.return;) node = node.return;
		return 3 === node.tag ? fiber : null;
	}
	function getSuspenseInstanceFromFiber(fiber) {
		if (13 === fiber.tag) {
			var suspenseState = fiber.memoizedState;
			null === suspenseState && (fiber = fiber.alternate, null !== fiber && (suspenseState = fiber.memoizedState));
			if (null !== suspenseState) return suspenseState.dehydrated;
		}
		return null;
	}
	function getActivityInstanceFromFiber(fiber) {
		if (31 === fiber.tag) {
			var activityState = fiber.memoizedState;
			null === activityState && (fiber = fiber.alternate, null !== fiber && (activityState = fiber.memoizedState));
			if (null !== activityState) return activityState.dehydrated;
		}
		return null;
	}
	function assertIsMounted(fiber) {
		if (getNearestMountedFiber(fiber) !== fiber) throw Error(formatProdErrorMessage(188));
	}
	function findCurrentFiberUsingSlowPath(fiber) {
		var alternate = fiber.alternate;
		if (!alternate) {
			alternate = getNearestMountedFiber(fiber);
			if (null === alternate) throw Error(formatProdErrorMessage(188));
			return alternate !== fiber ? null : fiber;
		}
		for (var a = fiber, b = alternate;;) {
			var parentA = a.return;
			if (null === parentA) break;
			var parentB = parentA.alternate;
			if (null === parentB) {
				b = parentA.return;
				if (null !== b) {
					a = b;
					continue;
				}
				break;
			}
			if (parentA.child === parentB.child) {
				for (parentB = parentA.child; parentB;) {
					if (parentB === a) return assertIsMounted(parentA), fiber;
					if (parentB === b) return assertIsMounted(parentA), alternate;
					parentB = parentB.sibling;
				}
				throw Error(formatProdErrorMessage(188));
			}
			if (a.return !== b.return) a = parentA, b = parentB;
			else {
				for (var didFindChild = !1, child$0 = parentA.child; child$0;) {
					if (child$0 === a) {
						didFindChild = !0;
						a = parentA;
						b = parentB;
						break;
					}
					if (child$0 === b) {
						didFindChild = !0;
						b = parentA;
						a = parentB;
						break;
					}
					child$0 = child$0.sibling;
				}
				if (!didFindChild) {
					for (child$0 = parentB.child; child$0;) {
						if (child$0 === a) {
							didFindChild = !0;
							a = parentB;
							b = parentA;
							break;
						}
						if (child$0 === b) {
							didFindChild = !0;
							b = parentB;
							a = parentA;
							break;
						}
						child$0 = child$0.sibling;
					}
					if (!didFindChild) throw Error(formatProdErrorMessage(189));
				}
			}
			if (a.alternate !== b) throw Error(formatProdErrorMessage(190));
		}
		if (3 !== a.tag) throw Error(formatProdErrorMessage(188));
		return a.stateNode.current === a ? fiber : alternate;
	}
	function findCurrentHostFiberImpl(node) {
		var tag = node.tag;
		if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return node;
		for (node = node.child; null !== node;) {
			tag = findCurrentHostFiberImpl(node);
			if (null !== tag) return tag;
			node = node.sibling;
		}
		return null;
	}
	function traverseVisibleInstancesAndTextInstances(child, searchWithinHosts, fn, a, b, c) {
		for (; null !== child;) {
			if ((5 === child.tag || 27 === child.tag || 6 === child.tag) && fn(child, a, b, c) || (22 !== child.tag || null === child.memoizedState) && (searchWithinHosts || 5 !== child.tag && 27 !== child.tag) && traverseVisibleInstancesAndTextInstances(child.child, searchWithinHosts, fn, a, b, c)) return !0;
			child = child.sibling;
		}
		return !1;
	}
	function getFragmentParentInstanceOrContainerFiber(fiber) {
		for (fiber = fiber.return; null !== fiber;) {
			if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) return fiber;
			fiber = fiber.return;
		}
		return null;
	}
	function fiberIsPortaledIntoHost(fiber) {
		var foundPortalParent = !1;
		for (fiber = fiber.return; null !== fiber;) {
			4 === fiber.tag && (foundPortalParent = !0);
			if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) break;
			fiber = fiber.return;
		}
		return foundPortalParent;
	}
	function getFragmentInstanceOrTextInstanceSiblings(fiber) {
		var result = [null, null], parentHostFiber = getFragmentParentInstanceOrContainerFiber(fiber);
		if (null === parentHostFiber) return result;
		findFragmentInstanceOrTextInstanceSiblings(result, fiber, parentHostFiber.child, { foundSelf: !1 });
		return result;
	}
	function findFragmentInstanceOrTextInstanceSiblings(result, self, child, state) {
		for (; null !== child;) {
			if (child === self) state.foundSelf = !0;
			else if (5 === child.tag || 27 === child.tag || 6 === child.tag) {
				if (state.foundSelf) return result[1] = child, !0;
				result[0] = child;
			} else if ((22 !== child.tag || null === child.memoizedState) && findFragmentInstanceOrTextInstanceSiblings(result, self, child.child, state)) return !0;
			child = child.sibling;
		}
		return !1;
	}
	function getInstanceFromHostFiber(fiber) {
		switch (fiber.tag) {
			case 5:
			case 27:
			case 6: return fiber.stateNode;
			case 3: return fiber.stateNode.containerInfo;
			default: throw Error(formatProdErrorMessage(559));
		}
	}
	var searchTarget = null, searchBoundary = null;
	function isFiberPrecedingCheck(child, target, boundary) {
		return child === boundary ? !0 : child === target ? (searchTarget = child, !0) : !1;
	}
	function isFiberFollowingCheck(child, target, boundary) {
		return child === boundary ? (searchBoundary = child, !1) : child === target ? (null !== searchBoundary && (searchTarget = child), !0) : !1;
	}
	function getParentForFragmentAncestors(inst) {
		if (null === inst) return null;
		do
			inst = null === inst ? null : inst.return;
		while (inst && 5 !== inst.tag && 27 !== inst.tag && 3 !== inst.tag);
		return inst ? inst : null;
	}
	function getLowestCommonAncestor(instA, instB, getParent) {
		for (var depthA = 0, tempA = instA; tempA; tempA = getParent(tempA)) depthA++;
		tempA = 0;
		for (var tempB = instB; tempB; tempB = getParent(tempB)) tempA++;
		for (; 0 < depthA - tempA;) instA = getParent(instA), depthA--;
		for (; 0 < tempA - depthA;) instB = getParent(instB), tempA--;
		for (; depthA--;) {
			if (instA === instB || null !== instB && instA === instB.alternate) return instA;
			instA = getParent(instA);
			instB = getParent(instB);
		}
		return null;
	}
	var assign = Object.assign, REACT_LEGACY_ELEMENT_TYPE = Symbol.for("react.element"), REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy");
	var REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_LEGACY_HIDDEN_TYPE = Symbol.for("react.legacy_hidden");
	var REACT_MEMO_CACHE_SENTINEL = Symbol.for("react.memo_cache_sentinel"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference");
	function getComponentNameFromType(type) {
		if (null == type) return null;
		if ("function" === typeof type) return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
		if ("string" === typeof type) return type;
		switch (type) {
			case REACT_FRAGMENT_TYPE: return "Fragment";
			case REACT_PROFILER_TYPE: return "Profiler";
			case REACT_STRICT_MODE_TYPE: return "StrictMode";
			case REACT_SUSPENSE_TYPE: return "Suspense";
			case REACT_SUSPENSE_LIST_TYPE: return "SuspenseList";
			case REACT_ACTIVITY_TYPE: return "Activity";
			case REACT_VIEW_TRANSITION_TYPE: return "ViewTransition";
		}
		if ("object" === typeof type) switch (type.$$typeof) {
			case REACT_PORTAL_TYPE: return "Portal";
			case REACT_CONTEXT_TYPE: return type.displayName || "Context";
			case REACT_CONSUMER_TYPE: return (type._context.displayName || "Context") + ".Consumer";
			case REACT_FORWARD_REF_TYPE:
				var innerType = type.render;
				type = type.displayName;
				type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
				return type;
			case REACT_MEMO_TYPE: return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
			case REACT_LAZY_TYPE:
				innerType = type._payload;
				type = type._init;
				try {
					return getComponentNameFromType(type(innerType));
				} catch (x) {}
		}
		return null;
	}
	var isArrayImpl = Array.isArray, ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ReactDOMSharedInternals = ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, sharedNotPendingObject = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, valueStack = [], index = -1;
	function createCursor(defaultValue) {
		return { current: defaultValue };
	}
	function pop(cursor) {
		0 > index || (cursor.current = valueStack[index], valueStack[index] = null, index--);
	}
	function push(cursor, value) {
		index++;
		valueStack[index] = cursor.current;
		cursor.current = value;
	}
	var contextStackCursor = createCursor(null), contextFiberStackCursor = createCursor(null), rootInstanceStackCursor = createCursor(null), hostTransitionProviderCursor = createCursor(null);
	function pushHostContainer(fiber, nextRootInstance) {
		push(rootInstanceStackCursor, nextRootInstance);
		push(contextFiberStackCursor, fiber);
		push(contextStackCursor, null);
		switch (nextRootInstance.nodeType) {
			case 9:
			case 11:
				fiber = (fiber = nextRootInstance.documentElement) ? (fiber = fiber.namespaceURI) ? getOwnHostContext(fiber) : 0 : 0;
				break;
			default: if (fiber = nextRootInstance.tagName, nextRootInstance = nextRootInstance.namespaceURI) nextRootInstance = getOwnHostContext(nextRootInstance), fiber = getChildHostContextProd(nextRootInstance, fiber);
			else switch (fiber) {
				case "svg":
					fiber = 1;
					break;
				case "math":
					fiber = 2;
					break;
				default: fiber = 0;
			}
		}
		pop(contextStackCursor);
		push(contextStackCursor, fiber);
	}
	function popHostContainer() {
		pop(contextStackCursor);
		pop(contextFiberStackCursor);
		pop(rootInstanceStackCursor);
	}
	function pushHostContext(fiber) {
		var stateHook = fiber.memoizedState;
		null !== stateHook && (HostTransitionContext._currentValue = stateHook.memoizedState, push(hostTransitionProviderCursor, fiber));
		stateHook = contextStackCursor.current;
		var JSCompiler_inline_result = getChildHostContextProd(stateHook, fiber.type);
		stateHook !== JSCompiler_inline_result && (push(contextFiberStackCursor, fiber), push(contextStackCursor, JSCompiler_inline_result));
	}
	function popHostContext(fiber) {
		contextFiberStackCursor.current === fiber && (pop(contextStackCursor), pop(contextFiberStackCursor));
		hostTransitionProviderCursor.current === fiber && (pop(hostTransitionProviderCursor), HostTransitionContext._currentValue = sharedNotPendingObject);
	}
	var prefix, suffix;
	function describeBuiltInComponentFrame(name) {
		if (void 0 === prefix) try {
			throw Error();
		} catch (x) {
			var match = x.stack.trim().match(/\n( *(at )?)/);
			prefix = match && match[1] || "";
			suffix = -1 < x.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + prefix + name + suffix;
	}
	var reentry = !1;
	function describeNativeComponentFrame(fn, construct) {
		if (!fn || reentry) return "";
		reentry = !0;
		var previousPrepareStackTrace = Error.prepareStackTrace;
		Error.prepareStackTrace = void 0;
		try {
			var RunInRootFrame = { DetermineComponentFrameRoot: function() {
				try {
					if (construct) {
						var Fake = function() {
							throw Error();
						};
						Object.defineProperty(Fake.prototype, "props", { set: function() {
							throw Error();
						} });
						if ("object" === typeof Reflect && Reflect.construct) {
							try {
								Reflect.construct(Fake, []);
							} catch (x) {
								var control = x;
							}
							Reflect.construct(fn, [], Fake);
						} else {
							try {
								Fake.call();
							} catch (x$1) {
								control = x$1;
							}
							Fake = !1;
							try {
								var prevProps = Object.getOwnPropertyDescriptor(fn.prototype, "props");
								Object.defineProperty(fn.prototype, "props", {
									configurable: !0,
									set: function() {
										throw Error();
									}
								});
								Fake = !0;
								new fn();
							} finally {
								Fake && (void 0 !== prevProps ? Object.defineProperty(fn.prototype, "props", prevProps) : delete fn.prototype.props);
							}
						}
					} else {
						try {
							throw Error();
						} catch (x$2) {
							control = x$2;
						}
						(Fake = fn()) && "function" === typeof Fake.catch && Fake.catch(function() {});
					}
				} catch (sample) {
					if (sample && control && "string" === typeof sample.stack) return [sample.stack, control.stack];
				}
				return [null, null];
			} };
			RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
			var namePropDescriptor = Object.getOwnPropertyDescriptor(RunInRootFrame.DetermineComponentFrameRoot, "name");
			namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(RunInRootFrame.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
			var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
			if (sampleStack && controlStack) {
				var sampleLines = sampleStack.split("\n"), controlLines = controlStack.split("\n");
				for (namePropDescriptor = RunInRootFrame = 0; RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot");) RunInRootFrame++;
				for (; namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes("DetermineComponentFrameRoot");) namePropDescriptor++;
				if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length) for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1; 1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor];) namePropDescriptor--;
				for (; 1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--) if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
					if (1 !== RunInRootFrame || 1 !== namePropDescriptor) do
						if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
							var frame = "\n" + sampleLines[RunInRootFrame].replace(" at new ", " at ");
							fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName));
							return frame;
						}
					while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
					break;
				}
			}
		} finally {
			reentry = !1, Error.prepareStackTrace = previousPrepareStackTrace;
		}
		return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
	}
	function describeFiber(fiber, childFiber) {
		switch (fiber.tag) {
			case 26:
			case 27:
			case 5: return describeBuiltInComponentFrame(fiber.type);
			case 16: return describeBuiltInComponentFrame("Lazy");
			case 13: return fiber.child !== childFiber && null !== childFiber ? describeBuiltInComponentFrame("Suspense Fallback") : describeBuiltInComponentFrame("Suspense");
			case 19: return describeBuiltInComponentFrame("SuspenseList");
			case 0:
			case 15: return describeNativeComponentFrame(fiber.type, !1);
			case 11: return describeNativeComponentFrame(fiber.type.render, !1);
			case 1: return describeNativeComponentFrame(fiber.type, !0);
			case 31: return describeBuiltInComponentFrame("Activity");
			case 30: return describeBuiltInComponentFrame("ViewTransition");
			default: return "";
		}
	}
	function getStackByFiberInDevAndProd(workInProgress) {
		try {
			var info = "", previous = null;
			do
				info += describeFiber(workInProgress, previous), previous = workInProgress, workInProgress = workInProgress.return;
			while (workInProgress);
			return info;
		} catch (x) {
			return "\nError generating stack: " + x.message + "\n" + x.stack;
		}
	}
	var hasOwnProperty = Object.prototype.hasOwnProperty, scheduleCallback$3 = Scheduler.unstable_scheduleCallback, cancelCallback$1 = Scheduler.unstable_cancelCallback, shouldYield = Scheduler.unstable_shouldYield, requestPaint = Scheduler.unstable_requestPaint, now = Scheduler.unstable_now, getCurrentPriorityLevel = Scheduler.unstable_getCurrentPriorityLevel, ImmediatePriority = Scheduler.unstable_ImmediatePriority, UserBlockingPriority = Scheduler.unstable_UserBlockingPriority, NormalPriority$1 = Scheduler.unstable_NormalPriority, LowPriority = Scheduler.unstable_LowPriority, IdlePriority = Scheduler.unstable_IdlePriority, log$1 = Scheduler.log, unstable_setDisableYieldValue = Scheduler.unstable_setDisableYieldValue, rendererID = null, injectedHook = null;
	function setIsStrictModeForDevtools(newIsStrictMode) {
		"function" === typeof log$1 && unstable_setDisableYieldValue(newIsStrictMode);
		if (injectedHook && "function" === typeof injectedHook.setStrictMode) try {
			injectedHook.setStrictMode(rendererID, newIsStrictMode);
		} catch (err) {}
	}
	var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback, log = Math.log, LN2 = Math.LN2;
	function clz32Fallback(x) {
		x >>>= 0;
		return 0 === x ? 32 : 31 - (log(x) / LN2 | 0) | 0;
	}
	var nextTransitionUpdateLane = 256, nextTransitionDeferredLane = 262144, nextRetryLane = 4194304;
	function getHighestPriorityLanes(lanes) {
		var pendingSyncLanes = lanes & 42;
		if (0 !== pendingSyncLanes) return pendingSyncLanes;
		switch (lanes & -lanes) {
			case 1: return 1;
			case 2: return 2;
			case 4: return 4;
			case 8: return 8;
			case 16: return 16;
			case 32: return 32;
			case 64: return 64;
			case 128: return 128;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072: return lanes & -lanes;
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return lanes & 3932160;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return lanes & 62914560;
			case 67108864: return 67108864;
			case 0x8000000: return 0x8000000;
			case 268435456: return 268435456;
			case 536870912: return 536870912;
			case 0x40000000: return 0;
			default: return lanes;
		}
	}
	function getNextLanes(root, wipLanes, rootHasPendingCommit) {
		var pendingLanes = root.pendingLanes;
		if (0 === pendingLanes) return 0;
		var nextLanes = 0, suspendedLanes = root.suspendedLanes, pingedLanes = root.pingedLanes;
		root = root.warmLanes;
		var nonIdlePendingLanes = pendingLanes & 0x7ffffff;
		0 !== nonIdlePendingLanes ? (pendingLanes = nonIdlePendingLanes & ~suspendedLanes, 0 !== pendingLanes ? nextLanes = getHighestPriorityLanes(pendingLanes) : (pingedLanes &= nonIdlePendingLanes, 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = nonIdlePendingLanes & ~root, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))))) : (nonIdlePendingLanes = pendingLanes & ~suspendedLanes, 0 !== nonIdlePendingLanes ? nextLanes = getHighestPriorityLanes(nonIdlePendingLanes) : 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = pendingLanes & ~root, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))));
		return 0 === nextLanes ? 0 : 0 !== wipLanes && wipLanes !== nextLanes && 0 === (wipLanes & suspendedLanes) && (suspendedLanes = nextLanes & -nextLanes, rootHasPendingCommit = wipLanes & -wipLanes, suspendedLanes >= rootHasPendingCommit || 32 === suspendedLanes && 0 !== (rootHasPendingCommit & 4194048)) ? wipLanes : nextLanes;
	}
	function checkIfRootIsPrerendering(root, renderLanes) {
		return 0 === (root.pendingLanes & ~(root.suspendedLanes & ~root.pingedLanes) & renderLanes);
	}
	function getEntangledLanes(root, renderLanes) {
		0 !== (renderLanes & 8) && (renderLanes |= renderLanes & 32);
		var allEntangledLanes = root.entangledLanes;
		if (0 !== allEntangledLanes) for (root = root.entanglements, allEntangledLanes &= renderLanes; 0 < allEntangledLanes;) {
			var index$4 = 31 - clz32(allEntangledLanes), lane = 1 << index$4;
			renderLanes |= root[index$4];
			allEntangledLanes &= ~lane;
		}
		return renderLanes;
	}
	function computeExpirationTime(lane, currentTime) {
		switch (lane) {
			case 1:
			case 2:
			case 4:
			case 8:
			case 64: return currentTime + 250;
			case 16:
			case 32:
			case 128:
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return currentTime + 5e3;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return -1;
			case 67108864:
			case 0x8000000:
			case 268435456:
			case 536870912:
			case 0x40000000: return -1;
			default: return -1;
		}
	}
	function claimNextRetryLane() {
		var lane = nextRetryLane;
		nextRetryLane <<= 1;
		0 === (nextRetryLane & 62914560) && (nextRetryLane = 4194304);
		return lane;
	}
	function createLaneMap(initial) {
		for (var laneMap = [], i = 0; 31 > i; i++) laneMap.push(initial);
		return laneMap;
	}
	function markRootUpdated$1(root, updateLane) {
		root.pendingLanes |= updateLane;
		268435456 !== updateLane && (root.suspendedLanes = 0, root.pingedLanes = 0, root.warmLanes = 0);
	}
	function markRootFinished(root, finishedLanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes) {
		var previouslyPendingLanes = root.pendingLanes;
		root.pendingLanes = remainingLanes;
		root.suspendedLanes = 0;
		root.pingedLanes = 0;
		root.warmLanes = 0;
		root.expiredLanes &= remainingLanes;
		root.entangledLanes &= remainingLanes;
		root.errorRecoveryDisabledLanes &= remainingLanes;
		root.shellSuspendCounter = 0;
		var entanglements = root.entanglements, expirationTimes = root.expirationTimes, hiddenUpdates = root.hiddenUpdates;
		for (remainingLanes = previouslyPendingLanes & ~remainingLanes; 0 < remainingLanes;) {
			var index$7 = 31 - clz32(remainingLanes), lane = 1 << index$7;
			entanglements[index$7] = 0;
			expirationTimes[index$7] = -1;
			var hiddenUpdatesForLane = hiddenUpdates[index$7];
			if (null !== hiddenUpdatesForLane) for (hiddenUpdates[index$7] = null, index$7 = 0; index$7 < hiddenUpdatesForLane.length; index$7++) {
				var update = hiddenUpdatesForLane[index$7];
				null !== update && (update.lane &= -536870913);
			}
			remainingLanes &= ~lane;
		}
		0 !== spawnedLane && markSpawnedDeferredLane(root, spawnedLane, 0);
		0 !== suspendedRetryLanes && 0 === updatedLanes && 0 !== root.tag && (root.suspendedLanes |= suspendedRetryLanes & ~(previouslyPendingLanes & ~finishedLanes));
	}
	function markSpawnedDeferredLane(root, spawnedLane, entangledLanes) {
		root.pendingLanes |= spawnedLane;
		root.suspendedLanes &= ~spawnedLane;
		var spawnedLaneIndex = 31 - clz32(spawnedLane);
		root.entangledLanes |= spawnedLane;
		root.entanglements[spawnedLaneIndex] = root.entanglements[spawnedLaneIndex] | 0x40000000 | entangledLanes & 261930;
	}
	function markRootEntangled(root, entangledLanes) {
		var rootEntangledLanes = root.entangledLanes |= entangledLanes;
		for (root = root.entanglements; rootEntangledLanes;) {
			var index$8 = 31 - clz32(rootEntangledLanes), lane = 1 << index$8;
			lane & entangledLanes | root[index$8] & entangledLanes && (root[index$8] |= entangledLanes);
			rootEntangledLanes &= ~lane;
		}
	}
	function getBumpedLaneForHydration(root, renderLanes) {
		var renderLane = renderLanes & -renderLanes;
		renderLane = 0 !== (renderLane & 42) ? 1 : getBumpedLaneForHydrationByLane(renderLane);
		return 0 !== (renderLane & (root.suspendedLanes | renderLanes)) ? 0 : renderLane;
	}
	function getBumpedLaneForHydrationByLane(lane) {
		switch (lane) {
			case 2:
				lane = 1;
				break;
			case 8:
				lane = 4;
				break;
			case 32:
				lane = 16;
				break;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152:
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432:
				lane = 128;
				break;
			case 268435456:
				lane = 0x8000000;
				break;
			default: lane = 0;
		}
		return lane;
	}
	function lanesToEventPriority(lanes) {
		lanes &= -lanes;
		return 2 < lanes ? 8 < lanes ? 0 !== (lanes & 0x7ffffff) ? 32 : 268435456 : 8 : 2;
	}
	function resolveUpdatePriority() {
		var updatePriority = ReactDOMSharedInternals.p;
		if (0 !== updatePriority) return updatePriority;
		updatePriority = window.event;
		return void 0 === updatePriority ? 32 : getEventPriority(updatePriority.type);
	}
	function runWithPriority(priority, fn) {
		var previousPriority = ReactDOMSharedInternals.p;
		try {
			return ReactDOMSharedInternals.p = priority, fn();
		} finally {
			ReactDOMSharedInternals.p = previousPriority;
		}
	}
	var randomKey = Math.random().toString(36).slice(2), internalInstanceKey = "__reactFiber$" + randomKey, internalPropsKey = "__reactProps$" + randomKey, internalContainerInstanceKey = "__reactContainer$" + randomKey, internalEventHandlersKey = "__reactEvents$" + randomKey, internalEventHandlerListenersKey = "__reactListeners$" + randomKey, internalEventHandlesSetKey = "__reactHandles$" + randomKey, internalRootNodeResourcesKey = "__reactResources$" + randomKey, internalHoistableMarker = "__reactMarker$" + randomKey, internalLoadPendingKey = "__reactLoad$" + randomKey;
	function detachDeletedInstance(node) {
		delete node[internalInstanceKey];
		delete node[internalPropsKey];
		delete node[internalEventHandlerListenersKey];
		delete node[internalEventHandlesSetKey];
	}
	function getClosestInstanceFromNode(targetNode) {
		var targetInst;
		if (targetInst = targetNode[internalInstanceKey]) return targetInst;
		for (var parentNode = targetNode.parentNode; parentNode;) {
			if (targetInst = parentNode[internalContainerInstanceKey] || parentNode[internalInstanceKey]) {
				parentNode = targetInst.alternate;
				if (null !== targetInst.child || null !== parentNode && null !== parentNode.child) for (targetNode = getParentHydrationBoundary(targetNode); null !== targetNode;) {
					if (parentNode = targetNode[internalInstanceKey]) return parentNode;
					targetNode = getParentHydrationBoundary(targetNode);
				}
				return targetInst;
			}
			targetNode = parentNode;
			parentNode = targetNode.parentNode;
		}
		return null;
	}
	function getInstanceFromNode(node) {
		if (node = node[internalInstanceKey] || node[internalContainerInstanceKey]) {
			var tag = node.tag;
			if (5 === tag || 6 === tag || 13 === tag || 31 === tag || 26 === tag || 27 === tag || 3 === tag) return node;
		}
		return null;
	}
	function getNodeFromInstance(inst) {
		var tag = inst.tag;
		if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return inst.stateNode;
		throw Error(formatProdErrorMessage(33));
	}
	function getResourcesFromRoot(root) {
		var resources = root[internalRootNodeResourcesKey];
		resources || (resources = root[internalRootNodeResourcesKey] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		});
		return resources;
	}
	function markNodeAsHoistable(node) {
		node[internalHoistableMarker] = !0;
	}
	function clearPendingLoadOnNode(node) {
		node[internalLoadPendingKey] = void 0;
	}
	var allNativeEvents = /* @__PURE__ */ new Set(), registrationNameDependencies = {};
	function registerTwoPhaseEvent(registrationName, dependencies) {
		registerDirectEvent(registrationName, dependencies);
		registerDirectEvent(registrationName + "Capture", dependencies);
	}
	function registerDirectEvent(registrationName, dependencies) {
		registrationNameDependencies[registrationName] = dependencies;
		for (registrationName = 0; registrationName < dependencies.length; registrationName++) allNativeEvents.add(dependencies[registrationName]);
	}
	var VALID_ATTRIBUTE_NAME_REGEX = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), illegalAttributeNameCache = {}, validatedAttributeNameCache = {};
	function isAttributeNameSafe(attributeName) {
		if (hasOwnProperty.call(validatedAttributeNameCache, attributeName)) return !0;
		if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return !1;
		if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName)) return validatedAttributeNameCache[attributeName] = !0;
		illegalAttributeNameCache[attributeName] = !0;
		return !1;
	}
	var viewTransitionMutationContext = !1;
	function pushMutationContext() {
		var prev = viewTransitionMutationContext;
		viewTransitionMutationContext = !1;
		return prev;
	}
	function setValueForAttribute(node, name, value) {
		if (isAttributeNameSafe(name)) if (null === value) node.removeAttribute(name);
		else {
			switch (typeof value) {
				case "undefined":
				case "function":
				case "symbol":
					node.removeAttribute(name);
					return;
				case "boolean":
					var prefix$10 = name.toLowerCase().slice(0, 5);
					if ("data-" !== prefix$10 && "aria-" !== prefix$10) {
						node.removeAttribute(name);
						return;
					}
			}
			node.setAttribute(name, value);
		}
	}
	function setValueForKnownAttribute(node, name, value) {
		if (null === value) node.removeAttribute(name);
		else {
			switch (typeof value) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					node.removeAttribute(name);
					return;
			}
			node.setAttribute(name, value);
		}
	}
	function setValueForNamespacedAttribute(node, namespace, name, value) {
		if (null === value) node.removeAttribute(name);
		else {
			switch (typeof value) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					node.removeAttribute(name);
					return;
			}
			node.setAttributeNS(namespace, name, value);
		}
	}
	function getToStringValue(value) {
		switch (typeof value) {
			case "bigint":
			case "boolean":
			case "number":
			case "string":
			case "undefined": return value;
			case "object": return value;
			default: return "";
		}
	}
	function isCheckable(elem) {
		var type = elem.type;
		return (elem = elem.nodeName) && "input" === elem.toLowerCase() && ("checkbox" === type || "radio" === type);
	}
	function trackValueOnNode(node, valueField, currentValue) {
		var descriptor = Object.getOwnPropertyDescriptor(node.constructor.prototype, valueField);
		if (!node.hasOwnProperty(valueField) && "undefined" !== typeof descriptor && "function" === typeof descriptor.get && "function" === typeof descriptor.set) {
			var get = descriptor.get, set = descriptor.set;
			Object.defineProperty(node, valueField, {
				configurable: !0,
				get: function() {
					return get.call(this);
				},
				set: function(value) {
					currentValue = "" + value;
					set.call(this, value);
				}
			});
			Object.defineProperty(node, valueField, { enumerable: descriptor.enumerable });
			return {
				getValue: function() {
					return currentValue;
				},
				setValue: function(value) {
					currentValue = "" + value;
				},
				stopTracking: function() {
					node._valueTracker = null;
					delete node[valueField];
				}
			};
		}
	}
	function track(node) {
		if (!node._valueTracker) {
			var valueField = isCheckable(node) ? "checked" : "value";
			node._valueTracker = trackValueOnNode(node, valueField, "" + node[valueField]);
		}
	}
	function updateValueIfChanged(node) {
		if (!node) return !1;
		var tracker = node._valueTracker;
		if (!tracker) return !0;
		var lastValue = tracker.getValue();
		var value = "";
		node && (value = isCheckable(node) ? node.checked ? "true" : "false" : node.value);
		node = value;
		return node !== lastValue ? (tracker.setValue(node), !0) : !1;
	}
	var escapeSelectorAttributeValueInsideDoubleQuotesRegex = /[\n"\\]/g;
	function escapeSelectorAttributeValueInsideDoubleQuotes(value) {
		return value.replace(escapeSelectorAttributeValueInsideDoubleQuotesRegex, function(ch) {
			return "\\" + ch.charCodeAt(0).toString(16) + " ";
		});
	}
	function updateInput(element, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name) {
		element.name = "";
		null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type ? element.type = type : element.removeAttribute("type");
		if (null != value) if ("number" === type) {
			if (0 === value && "" === element.value || element.value != value) element.value = "" + getToStringValue(value);
		} else element.value !== "" + getToStringValue(value) && (element.value = "" + getToStringValue(value));
		else "submit" !== type && "reset" !== type || element.removeAttribute("value");
		null != value ? "number" === type && element.value == value ? setDefaultValue(element, getToStringValue(element.value)) : setDefaultValue(element, getToStringValue(value)) : null != defaultValue ? setDefaultValue(element, getToStringValue(defaultValue)) : null != lastDefaultValue && element.removeAttribute("value");
		null == checked && null != defaultChecked && (element.defaultChecked = !!defaultChecked);
		null != checked && (element.checked = checked && "function" !== typeof checked && "symbol" !== typeof checked);
		null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name ? element.name = "" + getToStringValue(name) : element.removeAttribute("name");
	}
	function initInput(element, value, defaultValue, checked, defaultChecked, type, name, isHydrating) {
		null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type && (element.type = type);
		if (null != value || null != defaultValue) {
			if (!("submit" !== type && "reset" !== type || void 0 !== value && null !== value)) {
				track(element);
				return;
			}
			defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
			value = null != value ? "" + getToStringValue(value) : defaultValue;
			isHydrating || value === element.value || (element.value = value);
			element.defaultValue = value;
		}
		checked = null != checked ? checked : defaultChecked;
		checked = "function" !== typeof checked && "symbol" !== typeof checked && !!checked;
		element.checked = isHydrating ? element.checked : !!checked;
		element.defaultChecked = !!checked;
		null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name && (element.name = name);
		track(element);
	}
	function setDefaultValue(node, value) {
		node.defaultValue !== "" + value && (node.defaultValue = "" + value);
	}
	function updateOptions(node, multiple, propValue, setDefaultSelected) {
		node = node.options;
		if (multiple) {
			multiple = {};
			for (var i = 0; i < propValue.length; i++) multiple["$" + propValue[i]] = !0;
			for (propValue = 0; propValue < node.length; propValue++) i = multiple.hasOwnProperty("$" + node[propValue].value), node[propValue].selected !== i && (node[propValue].selected = i), i && setDefaultSelected && (node[propValue].defaultSelected = !0);
		} else {
			propValue = "" + getToStringValue(propValue);
			multiple = null;
			for (i = 0; i < node.length; i++) {
				if (node[i].value === propValue) {
					node[i].selected = !0;
					setDefaultSelected && (node[i].defaultSelected = !0);
					return;
				}
				null !== multiple || node[i].disabled || (multiple = node[i]);
			}
			null !== multiple && (multiple.selected = !0);
		}
	}
	function updateTextarea(element, value, defaultValue) {
		if (null != value && (value = "" + getToStringValue(value), value !== element.value && (element.value = value), null == defaultValue)) {
			element.defaultValue !== value && (element.defaultValue = value);
			return;
		}
		element.defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
	}
	function initTextarea(element, value, defaultValue, children) {
		if (null == value) {
			if (null != children) {
				if (null != defaultValue) throw Error(formatProdErrorMessage(92));
				if (isArrayImpl(children)) {
					if (1 < children.length) throw Error(formatProdErrorMessage(93));
					children = children[0];
				}
				defaultValue = children;
			}
			defaultValue ??= "";
			value = defaultValue;
		}
		defaultValue = getToStringValue(value);
		element.defaultValue = defaultValue;
		children = element.textContent;
		children === defaultValue && "" !== children && null !== children && (element.value = children);
		track(element);
	}
	function setTextContent(node, text) {
		if (text) {
			var firstChild = node.firstChild;
			if (firstChild && firstChild === node.lastChild && 3 === firstChild.nodeType) {
				firstChild.nodeValue = text;
				return;
			}
		}
		node.textContent = text;
	}
	var unitlessNumbers = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function setValueForStyle(style, styleName, value) {
		var isCustomProperty = 0 === styleName.indexOf("--");
		null == value || "boolean" === typeof value || "" === value ? isCustomProperty ? style.setProperty(styleName, "") : "float" === styleName ? style.cssFloat = "" : style[styleName] = "" : isCustomProperty ? style.setProperty(styleName, value) : "number" !== typeof value || 0 === value || unitlessNumbers.has(styleName) ? "float" === styleName ? style.cssFloat = value : style[styleName] = ("" + value).trim() : style[styleName] = value + "px";
	}
	function setValueForStyles(node, styles, prevStyles) {
		if (null != styles && "object" !== typeof styles) throw Error(formatProdErrorMessage(62));
		node = node.style;
		if (null != prevStyles) {
			for (var styleName in prevStyles) !prevStyles.hasOwnProperty(styleName) || null != styles && styles.hasOwnProperty(styleName) || (0 === styleName.indexOf("--") ? node.setProperty(styleName, "") : "float" === styleName ? node.cssFloat = "" : node[styleName] = "", viewTransitionMutationContext = !0);
			for (var styleName$16 in styles) styleName = styles[styleName$16], styles.hasOwnProperty(styleName$16) && prevStyles[styleName$16] !== styleName && (setValueForStyle(node, styleName$16, styleName), viewTransitionMutationContext = !0);
		} else for (var styleName$17 in styles) styles.hasOwnProperty(styleName$17) && setValueForStyle(node, styleName$17, styles[styleName$17]);
	}
	function isCustomElement(tagName) {
		if (-1 === tagName.indexOf("-")) return !1;
		switch (tagName) {
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": return !1;
			default: return !0;
		}
	}
	var aliases = /* @__PURE__ */ new Map([
		["acceptCharset", "accept-charset"],
		["htmlFor", "for"],
		["httpEquiv", "http-equiv"],
		["crossOrigin", "crossorigin"],
		["accentHeight", "accent-height"],
		["alignmentBaseline", "alignment-baseline"],
		["arabicForm", "arabic-form"],
		["baselineShift", "baseline-shift"],
		["capHeight", "cap-height"],
		["clipPath", "clip-path"],
		["clipRule", "clip-rule"],
		["colorInterpolation", "color-interpolation"],
		["colorInterpolationFilters", "color-interpolation-filters"],
		["colorProfile", "color-profile"],
		["colorRendering", "color-rendering"],
		["dominantBaseline", "dominant-baseline"],
		["enableBackground", "enable-background"],
		["fillOpacity", "fill-opacity"],
		["fillRule", "fill-rule"],
		["floodColor", "flood-color"],
		["floodOpacity", "flood-opacity"],
		["fontFamily", "font-family"],
		["fontSize", "font-size"],
		["fontSizeAdjust", "font-size-adjust"],
		["fontStretch", "font-stretch"],
		["fontStyle", "font-style"],
		["fontVariant", "font-variant"],
		["fontWeight", "font-weight"],
		["glyphName", "glyph-name"],
		["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
		["glyphOrientationVertical", "glyph-orientation-vertical"],
		["horizAdvX", "horiz-adv-x"],
		["horizOriginX", "horiz-origin-x"],
		["imageRendering", "image-rendering"],
		["letterSpacing", "letter-spacing"],
		["lightingColor", "lighting-color"],
		["markerEnd", "marker-end"],
		["markerMid", "marker-mid"],
		["markerStart", "marker-start"],
		["maskType", "mask-type"],
		["overlinePosition", "overline-position"],
		["overlineThickness", "overline-thickness"],
		["paintOrder", "paint-order"],
		["panose-1", "panose-1"],
		["pointerEvents", "pointer-events"],
		["renderingIntent", "rendering-intent"],
		["shapeRendering", "shape-rendering"],
		["stopColor", "stop-color"],
		["stopOpacity", "stop-opacity"],
		["strikethroughPosition", "strikethrough-position"],
		["strikethroughThickness", "strikethrough-thickness"],
		["strokeDasharray", "stroke-dasharray"],
		["strokeDashoffset", "stroke-dashoffset"],
		["strokeLinecap", "stroke-linecap"],
		["strokeLinejoin", "stroke-linejoin"],
		["strokeMiterlimit", "stroke-miterlimit"],
		["strokeOpacity", "stroke-opacity"],
		["strokeWidth", "stroke-width"],
		["textAnchor", "text-anchor"],
		["textDecoration", "text-decoration"],
		["textRendering", "text-rendering"],
		["transformOrigin", "transform-origin"],
		["underlinePosition", "underline-position"],
		["underlineThickness", "underline-thickness"],
		["unicodeBidi", "unicode-bidi"],
		["unicodeRange", "unicode-range"],
		["unitsPerEm", "units-per-em"],
		["vAlphabetic", "v-alphabetic"],
		["vHanging", "v-hanging"],
		["vIdeographic", "v-ideographic"],
		["vMathematical", "v-mathematical"],
		["vectorEffect", "vector-effect"],
		["vertAdvY", "vert-adv-y"],
		["vertOriginX", "vert-origin-x"],
		["vertOriginY", "vert-origin-y"],
		["wordSpacing", "word-spacing"],
		["writingMode", "writing-mode"],
		["xmlnsXlink", "xmlns:xlink"],
		["xHeight", "x-height"]
	]), isJavaScriptProtocol = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function sanitizeURL(url) {
		return isJavaScriptProtocol.test("" + url) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : url;
	}
	function noop$1() {}
	var currentReplayingEvent = null;
	function getEventTarget(nativeEvent) {
		nativeEvent = nativeEvent.target || nativeEvent.srcElement || window;
		nativeEvent.correspondingUseElement && (nativeEvent = nativeEvent.correspondingUseElement);
		return 3 === nativeEvent.nodeType ? nativeEvent.parentNode : nativeEvent;
	}
	var restoreTarget = null, restoreQueue = null;
	function restoreStateOfTarget(target) {
		var internalInstance = getInstanceFromNode(target);
		if (internalInstance && (target = internalInstance.stateNode)) {
			var props = target[internalPropsKey] || null;
			a: switch (target = internalInstance.stateNode, internalInstance.type) {
				case "input":
					updateInput(target, props.value, props.defaultValue, props.defaultValue, props.checked, props.defaultChecked, props.type, props.name);
					internalInstance = props.name;
					if ("radio" === props.type && null != internalInstance) {
						for (props = target; props.parentNode;) props = props.parentNode;
						props = props.querySelectorAll("input[name=\"" + escapeSelectorAttributeValueInsideDoubleQuotes("" + internalInstance) + "\"][type=\"radio\"]");
						for (internalInstance = 0; internalInstance < props.length; internalInstance++) {
							var otherNode = props[internalInstance];
							if (otherNode !== target && otherNode.form === target.form) {
								var otherProps = otherNode[internalPropsKey] || null;
								if (!otherProps) throw Error(formatProdErrorMessage(90));
								updateInput(otherNode, otherProps.value, otherProps.defaultValue, otherProps.defaultValue, otherProps.checked, otherProps.defaultChecked, otherProps.type, otherProps.name);
							}
						}
						for (internalInstance = 0; internalInstance < props.length; internalInstance++) otherNode = props[internalInstance], otherNode.form === target.form && updateValueIfChanged(otherNode);
					}
					break a;
				case "textarea":
					updateTextarea(target, props.value, props.defaultValue);
					break a;
				case "select": internalInstance = props.value, null != internalInstance && updateOptions(target, !!props.multiple, internalInstance, !1);
			}
		}
	}
	var isInsideEventHandler = !1;
	function batchedUpdates$1(fn, a, b) {
		if (isInsideEventHandler) return fn(a, b);
		isInsideEventHandler = !0;
		try {
			return fn(a);
		} finally {
			if (isInsideEventHandler = !1, null !== restoreTarget || null !== restoreQueue) {
				if (flushSyncWork$1(), restoreTarget && (a = restoreTarget, fn = restoreQueue, restoreQueue = restoreTarget = null, restoreStateOfTarget(a), fn)) for (a = 0; a < fn.length; a++) restoreStateOfTarget(fn[a]);
			}
		}
	}
	function getListener(inst, registrationName) {
		var stateNode = inst.stateNode;
		if (null === stateNode) return null;
		var props = stateNode[internalPropsKey] || null;
		if (null === props) return null;
		stateNode = props[registrationName];
		a: switch (registrationName) {
			case "onClick":
			case "onClickCapture":
			case "onDoubleClick":
			case "onDoubleClickCapture":
			case "onMouseDown":
			case "onMouseDownCapture":
			case "onMouseMove":
			case "onMouseMoveCapture":
			case "onMouseUp":
			case "onMouseUpCapture":
			case "onMouseEnter":
				(props = !props.disabled) || (inst = inst.type, props = !("button" === inst || "input" === inst || "select" === inst || "textarea" === inst));
				inst = !props;
				break a;
			default: inst = !1;
		}
		if (inst) return null;
		if (stateNode && "function" !== typeof stateNode) throw Error(formatProdErrorMessage(231, registrationName, typeof stateNode));
		return stateNode;
	}
	var canUseDOM = !("undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement), passiveBrowserEventsSupported = !1;
	if (canUseDOM) try {
		var options = {};
		Object.defineProperty(options, "passive", { get: function() {
			passiveBrowserEventsSupported = !0;
		} });
		window.addEventListener("test", options, options);
		window.removeEventListener("test", options, options);
	} catch (e) {
		passiveBrowserEventsSupported = !1;
	}
	var root = null, startText = null, fallbackText = null;
	function getData() {
		if (fallbackText) return fallbackText;
		var start, startValue = startText, startLength = startValue.length, end, endValue = "value" in root ? root.value : root.textContent, endLength = endValue.length;
		for (start = 0; start < startLength && startValue[start] === endValue[start]; start++);
		var minEnd = startLength - start;
		for (end = 1; end <= minEnd && startValue[startLength - end] === endValue[endLength - end]; end++);
		return fallbackText = endValue.slice(start, 1 < end ? 1 - end : void 0);
	}
	function getEventCharCode(nativeEvent) {
		var keyCode = nativeEvent.keyCode;
		"charCode" in nativeEvent ? (nativeEvent = nativeEvent.charCode, 0 === nativeEvent && 13 === keyCode && (nativeEvent = 13)) : nativeEvent = keyCode;
		10 === nativeEvent && (nativeEvent = 13);
		return 32 <= nativeEvent || 13 === nativeEvent ? nativeEvent : 0;
	}
	function functionThatReturnsTrue() {
		return !0;
	}
	function functionThatReturnsFalse() {
		return !1;
	}
	function createSyntheticEvent(Interface) {
		function SyntheticBaseEvent(reactName, reactEventType, targetInst, nativeEvent, nativeEventTarget) {
			this._reactName = reactName;
			this._targetInst = targetInst;
			this.type = reactEventType;
			this.nativeEvent = nativeEvent;
			this.target = nativeEventTarget;
			this.currentTarget = null;
			for (var propName in Interface) Interface.hasOwnProperty(propName) && (reactName = Interface[propName], this[propName] = reactName ? reactName(nativeEvent) : nativeEvent[propName]);
			this.isDefaultPrevented = (null != nativeEvent.defaultPrevented ? nativeEvent.defaultPrevented : !1 === nativeEvent.returnValue) ? functionThatReturnsTrue : functionThatReturnsFalse;
			this.isPropagationStopped = functionThatReturnsFalse;
			return this;
		}
		assign(SyntheticBaseEvent.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var event = this.nativeEvent;
				event && (event.preventDefault ? event.preventDefault() : "unknown" !== typeof event.returnValue && (event.returnValue = !1), this.isDefaultPrevented = functionThatReturnsTrue);
			},
			stopPropagation: function() {
				var event = this.nativeEvent;
				event && (event.stopPropagation ? event.stopPropagation() : "unknown" !== typeof event.cancelBubble && (event.cancelBubble = !0), this.isPropagationStopped = functionThatReturnsTrue);
			},
			persist: function() {},
			isPersistent: functionThatReturnsTrue
		});
		return SyntheticBaseEvent;
	}
	var EventInterface = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(event) {
			return event.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, SyntheticEvent = createSyntheticEvent(EventInterface), UIEventInterface = assign({}, EventInterface, {
		view: 0,
		detail: 0
	}), SyntheticUIEvent = createSyntheticEvent(UIEventInterface), lastMovementX, lastMovementY, lastMouseEvent, MouseEventInterface = assign({}, UIEventInterface, {
		screenX: 0,
		screenY: 0,
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		getModifierState: getEventModifierState,
		button: 0,
		buttons: 0,
		relatedTarget: function(event) {
			return void 0 === event.relatedTarget ? event.fromElement === event.srcElement ? event.toElement : event.fromElement : event.relatedTarget;
		},
		movementX: function(event) {
			if ("movementX" in event) return event.movementX;
			event !== lastMouseEvent && (lastMouseEvent && "mousemove" === event.type ? (lastMovementX = event.screenX - lastMouseEvent.screenX, lastMovementY = event.screenY - lastMouseEvent.screenY) : lastMovementY = lastMovementX = 0, lastMouseEvent = event);
			return lastMovementX;
		},
		movementY: function(event) {
			return "movementY" in event ? event.movementY : lastMovementY;
		}
	}), SyntheticMouseEvent = createSyntheticEvent(MouseEventInterface), SyntheticDragEvent = createSyntheticEvent(assign({}, MouseEventInterface, { dataTransfer: 0 })), SyntheticFocusEvent = createSyntheticEvent(assign({}, UIEventInterface, { relatedTarget: 0 })), SyntheticAnimationEvent = createSyntheticEvent(assign({}, EventInterface, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), SyntheticClipboardEvent = createSyntheticEvent(assign({}, EventInterface, { clipboardData: function(event) {
		return "clipboardData" in event ? event.clipboardData : window.clipboardData;
	} })), SyntheticCompositionEvent = createSyntheticEvent(assign({}, EventInterface, { data: 0 })), normalizeKey = {
		Esc: "Escape",
		Spacebar: " ",
		Left: "ArrowLeft",
		Up: "ArrowUp",
		Right: "ArrowRight",
		Down: "ArrowDown",
		Del: "Delete",
		Win: "OS",
		Menu: "ContextMenu",
		Apps: "ContextMenu",
		Scroll: "ScrollLock",
		MozPrintableKey: "Unidentified"
	}, translateToKey = {
		8: "Backspace",
		9: "Tab",
		12: "Clear",
		13: "Enter",
		16: "Shift",
		17: "Control",
		18: "Alt",
		19: "Pause",
		20: "CapsLock",
		27: "Escape",
		32: " ",
		33: "PageUp",
		34: "PageDown",
		35: "End",
		36: "Home",
		37: "ArrowLeft",
		38: "ArrowUp",
		39: "ArrowRight",
		40: "ArrowDown",
		45: "Insert",
		46: "Delete",
		112: "F1",
		113: "F2",
		114: "F3",
		115: "F4",
		116: "F5",
		117: "F6",
		118: "F7",
		119: "F8",
		120: "F9",
		121: "F10",
		122: "F11",
		123: "F12",
		144: "NumLock",
		145: "ScrollLock",
		224: "Meta"
	}, modifierKeyToProp = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function modifierStateGetter(keyArg) {
		var nativeEvent = this.nativeEvent;
		return nativeEvent.getModifierState ? nativeEvent.getModifierState(keyArg) : (keyArg = modifierKeyToProp[keyArg]) ? !!nativeEvent[keyArg] : !1;
	}
	function getEventModifierState() {
		return modifierStateGetter;
	}
	var SyntheticKeyboardEvent = createSyntheticEvent(assign({}, UIEventInterface, {
		key: function(nativeEvent) {
			if (nativeEvent.key) {
				var key = normalizeKey[nativeEvent.key] || nativeEvent.key;
				if ("Unidentified" !== key) return key;
			}
			return "keypress" === nativeEvent.type ? (nativeEvent = getEventCharCode(nativeEvent), 13 === nativeEvent ? "Enter" : String.fromCharCode(nativeEvent)) : "keydown" === nativeEvent.type || "keyup" === nativeEvent.type ? translateToKey[nativeEvent.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: getEventModifierState,
		charCode: function(event) {
			return "keypress" === event.type ? getEventCharCode(event) : 0;
		},
		keyCode: function(event) {
			return "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
		},
		which: function(event) {
			return "keypress" === event.type ? getEventCharCode(event) : "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
		}
	})), SyntheticPointerEvent = createSyntheticEvent(assign({}, MouseEventInterface, {
		pointerId: 0,
		width: 0,
		height: 0,
		pressure: 0,
		tangentialPressure: 0,
		tiltX: 0,
		tiltY: 0,
		twist: 0,
		pointerType: 0,
		isPrimary: 0
	})), SyntheticSubmitEvent = createSyntheticEvent(assign({}, EventInterface, { submitter: 0 })), SyntheticTouchEvent = createSyntheticEvent(assign({}, UIEventInterface, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: getEventModifierState
	})), SyntheticTransitionEvent = createSyntheticEvent(assign({}, EventInterface, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), SyntheticWheelEvent = createSyntheticEvent(assign({}, MouseEventInterface, {
		deltaX: function(event) {
			return "deltaX" in event ? event.deltaX : "wheelDeltaX" in event ? -event.wheelDeltaX : 0;
		},
		deltaY: function(event) {
			return "deltaY" in event ? event.deltaY : "wheelDeltaY" in event ? -event.wheelDeltaY : "wheelDelta" in event ? -event.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), SyntheticToggleEvent = createSyntheticEvent(assign({}, EventInterface, {
		newState: 0,
		oldState: 0,
		source: 0
	})), END_KEYCODES = [
		9,
		13,
		27,
		32
	], canUseCompositionEvent = canUseDOM && "CompositionEvent" in window, documentMode = null;
	canUseDOM && "documentMode" in document && (documentMode = document.documentMode);
	var canUseTextInputEvent = canUseDOM && "TextEvent" in window && !documentMode, useFallbackCompositionData = canUseDOM && (!canUseCompositionEvent || documentMode && 8 < documentMode && 11 >= documentMode), SPACEBAR_CHAR = String.fromCharCode(32), hasSpaceKeypress = !1;
	function isFallbackCompositionEnd(domEventName, nativeEvent) {
		switch (domEventName) {
			case "keyup": return -1 !== END_KEYCODES.indexOf(nativeEvent.keyCode);
			case "keydown": return 229 !== nativeEvent.keyCode;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function getDataFromCustomEvent(nativeEvent) {
		nativeEvent = nativeEvent.detail;
		return "object" === typeof nativeEvent && "data" in nativeEvent ? nativeEvent.data : null;
	}
	var isComposing = !1;
	function getNativeBeforeInputChars(domEventName, nativeEvent) {
		switch (domEventName) {
			case "compositionend": return getDataFromCustomEvent(nativeEvent);
			case "keypress":
				if (32 !== nativeEvent.which) return null;
				hasSpaceKeypress = !0;
				return SPACEBAR_CHAR;
			case "textInput": return domEventName = nativeEvent.data, domEventName === SPACEBAR_CHAR && hasSpaceKeypress ? null : domEventName;
			default: return null;
		}
	}
	function getFallbackBeforeInputChars(domEventName, nativeEvent) {
		if (isComposing) return "compositionend" === domEventName || !canUseCompositionEvent && isFallbackCompositionEnd(domEventName, nativeEvent) ? (domEventName = getData(), fallbackText = startText = root = null, isComposing = !1, domEventName) : null;
		switch (domEventName) {
			case "paste": return null;
			case "keypress":
				if (!(nativeEvent.ctrlKey || nativeEvent.altKey || nativeEvent.metaKey) || nativeEvent.ctrlKey && nativeEvent.altKey) {
					if (nativeEvent.char && 1 < nativeEvent.char.length) return nativeEvent.char;
					if (nativeEvent.which) return String.fromCharCode(nativeEvent.which);
				}
				return null;
			case "compositionend": return useFallbackCompositionData && "ko" !== nativeEvent.locale ? null : nativeEvent.data;
			default: return null;
		}
	}
	var supportedInputTypes = {
		color: !0,
		date: !0,
		datetime: !0,
		"datetime-local": !0,
		email: !0,
		month: !0,
		number: !0,
		password: !0,
		range: !0,
		search: !0,
		tel: !0,
		text: !0,
		time: !0,
		url: !0,
		week: !0
	};
	function isTextInputElement(elem) {
		var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
		return "input" === nodeName ? !!supportedInputTypes[elem.type] : "textarea" === nodeName ? !0 : !1;
	}
	function createAndAccumulateChangeEvent(dispatchQueue, inst, nativeEvent, target) {
		restoreTarget ? restoreQueue ? restoreQueue.push(target) : restoreQueue = [target] : restoreTarget = target;
		inst = accumulateTwoPhaseListeners(inst, "onChange");
		0 < inst.length && (nativeEvent = new SyntheticEvent("onChange", "change", null, nativeEvent, target), dispatchQueue.push({
			event: nativeEvent,
			listeners: inst
		}));
	}
	var activeElement$1 = null, activeElementInst$1 = null;
	function runEventInBatch(dispatchQueue) {
		processDispatchQueue(dispatchQueue, 0);
	}
	function getInstIfValueChanged(targetInst) {
		if (updateValueIfChanged(getNodeFromInstance(targetInst))) return targetInst;
	}
	function getTargetInstForChangeEvent(domEventName, targetInst) {
		if ("change" === domEventName) return targetInst;
	}
	var isInputEventSupported = !1;
	if (canUseDOM) {
		var JSCompiler_inline_result$jscomp$318;
		if (canUseDOM) {
			var isSupported$jscomp$inline_474 = "oninput" in document;
			if (!isSupported$jscomp$inline_474) {
				var element$jscomp$inline_475 = document.createElement("div");
				element$jscomp$inline_475.setAttribute("oninput", "return;");
				isSupported$jscomp$inline_474 = "function" === typeof element$jscomp$inline_475.oninput;
			}
			JSCompiler_inline_result$jscomp$318 = isSupported$jscomp$inline_474;
		} else JSCompiler_inline_result$jscomp$318 = !1;
		isInputEventSupported = JSCompiler_inline_result$jscomp$318 && (!document.documentMode || 9 < document.documentMode);
	}
	function stopWatchingForValueChange() {
		activeElement$1 && (activeElement$1.detachEvent("onpropertychange", handlePropertyChange), activeElementInst$1 = activeElement$1 = null);
	}
	function handlePropertyChange(nativeEvent) {
		if ("value" === nativeEvent.propertyName && getInstIfValueChanged(activeElementInst$1)) {
			var dispatchQueue = [];
			createAndAccumulateChangeEvent(dispatchQueue, activeElementInst$1, nativeEvent, getEventTarget(nativeEvent));
			batchedUpdates$1(runEventInBatch, dispatchQueue);
		}
	}
	function handleEventsForInputEventPolyfill(domEventName, target, targetInst) {
		"focusin" === domEventName ? (stopWatchingForValueChange(), activeElement$1 = target, activeElementInst$1 = targetInst, activeElement$1.attachEvent("onpropertychange", handlePropertyChange)) : "focusout" === domEventName && stopWatchingForValueChange();
	}
	function getTargetInstForInputEventPolyfill(domEventName) {
		if ("selectionchange" === domEventName || "keyup" === domEventName || "keydown" === domEventName) return getInstIfValueChanged(activeElementInst$1);
	}
	function getTargetInstForClickEvent(domEventName, targetInst) {
		if ("click" === domEventName) return getInstIfValueChanged(targetInst);
	}
	function getTargetInstForInputOrChangeEvent(domEventName, targetInst) {
		if ("input" === domEventName || "change" === domEventName) return getInstIfValueChanged(targetInst);
	}
	function is(x, y) {
		return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
	}
	var objectIs = "function" === typeof Object.is ? Object.is : is;
	function shallowEqual(objA, objB) {
		if (objectIs(objA, objB)) return !0;
		if ("object" !== typeof objA || null === objA || "object" !== typeof objB || null === objB) return !1;
		var keysA = Object.keys(objA), keysB = Object.keys(objB);
		if (keysA.length !== keysB.length) return !1;
		for (keysB = 0; keysB < keysA.length; keysB++) {
			var currentKey = keysA[keysB];
			if (!hasOwnProperty.call(objB, currentKey) || !objectIs(objA[currentKey], objB[currentKey])) return !1;
		}
		return !0;
	}
	function getActiveElement(doc) {
		doc = doc || ("undefined" !== typeof document ? document : void 0);
		if ("undefined" === typeof doc) return null;
		try {
			return doc.activeElement || doc.body;
		} catch (e$20) {
			return doc.body;
		}
	}
	function getLeafNode(node) {
		for (; node && node.firstChild;) node = node.firstChild;
		return node;
	}
	function getNodeForCharacterOffset(root, offset) {
		var node = getLeafNode(root);
		root = 0;
		for (var nodeEnd; node;) {
			if (3 === node.nodeType) {
				nodeEnd = root + node.textContent.length;
				if (root <= offset && nodeEnd >= offset) return {
					node,
					offset: offset - root
				};
				root = nodeEnd;
			}
			a: {
				for (; node;) {
					if (node.nextSibling) {
						node = node.nextSibling;
						break a;
					}
					node = node.parentNode;
				}
				node = void 0;
			}
			node = getLeafNode(node);
		}
	}
	function containsNode(outerNode, innerNode) {
		return outerNode && innerNode ? outerNode === innerNode ? !0 : outerNode && 3 === outerNode.nodeType ? !1 : innerNode && 3 === innerNode.nodeType ? containsNode(outerNode, innerNode.parentNode) : "contains" in outerNode ? outerNode.contains(innerNode) : outerNode.compareDocumentPosition ? !!(outerNode.compareDocumentPosition(innerNode) & 16) : !1 : !1;
	}
	function getActiveElementDeep(containerInfo) {
		containerInfo = null != containerInfo && null != containerInfo.ownerDocument && null != containerInfo.ownerDocument.defaultView ? containerInfo.ownerDocument.defaultView : window;
		for (var element = getActiveElement(containerInfo.document); element instanceof containerInfo.HTMLIFrameElement;) {
			try {
				var JSCompiler_inline_result = "string" === typeof element.contentWindow.location.href;
			} catch (err) {
				JSCompiler_inline_result = !1;
			}
			if (JSCompiler_inline_result) containerInfo = element.contentWindow;
			else break;
			element = getActiveElement(containerInfo.document);
		}
		return element;
	}
	function hasSelectionCapabilities(elem) {
		var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
		return nodeName && ("input" === nodeName && ("text" === elem.type || "search" === elem.type || "tel" === elem.type || "url" === elem.type || "password" === elem.type) || "textarea" === nodeName || "true" === elem.contentEditable);
	}
	var skipSelectionChangeEvent = canUseDOM && "documentMode" in document && 11 >= document.documentMode, activeElement = null, activeElementInst = null, lastSelection = null, mouseDown = !1;
	function constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget) {
		var doc = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget.document : 9 === nativeEventTarget.nodeType ? nativeEventTarget : nativeEventTarget.ownerDocument;
		mouseDown || null == activeElement || activeElement !== getActiveElement(doc) || (doc = activeElement, "selectionStart" in doc && hasSelectionCapabilities(doc) ? doc = {
			start: doc.selectionStart,
			end: doc.selectionEnd
		} : (doc = (doc.ownerDocument && doc.ownerDocument.defaultView || window).getSelection(), doc = {
			anchorNode: doc.anchorNode,
			anchorOffset: doc.anchorOffset,
			focusNode: doc.focusNode,
			focusOffset: doc.focusOffset
		}), lastSelection && shallowEqual(lastSelection, doc) || (lastSelection = doc, doc = accumulateTwoPhaseListeners(activeElementInst, "onSelect"), 0 < doc.length && (nativeEvent = new SyntheticEvent("onSelect", "select", null, nativeEvent, nativeEventTarget), dispatchQueue.push({
			event: nativeEvent,
			listeners: doc
		}), nativeEvent.target = activeElement)));
	}
	function makePrefixMap(styleProp, eventName) {
		var prefixes = {};
		prefixes[styleProp.toLowerCase()] = eventName.toLowerCase();
		prefixes["Webkit" + styleProp] = "webkit" + eventName;
		prefixes["Moz" + styleProp] = "moz" + eventName;
		return prefixes;
	}
	var vendorPrefixes = {
		animationend: makePrefixMap("Animation", "AnimationEnd"),
		animationiteration: makePrefixMap("Animation", "AnimationIteration"),
		animationstart: makePrefixMap("Animation", "AnimationStart"),
		transitionrun: makePrefixMap("Transition", "TransitionRun"),
		transitionstart: makePrefixMap("Transition", "TransitionStart"),
		transitioncancel: makePrefixMap("Transition", "TransitionCancel"),
		transitionend: makePrefixMap("Transition", "TransitionEnd")
	}, prefixedEventNames = {}, style = {};
	canUseDOM && (style = document.createElement("div").style, "AnimationEvent" in window || (delete vendorPrefixes.animationend.animation, delete vendorPrefixes.animationiteration.animation, delete vendorPrefixes.animationstart.animation), "TransitionEvent" in window || delete vendorPrefixes.transitionend.transition);
	function getVendorPrefixedEventName(eventName) {
		if (prefixedEventNames[eventName]) return prefixedEventNames[eventName];
		if (!vendorPrefixes[eventName]) return eventName;
		var prefixMap = vendorPrefixes[eventName], styleProp;
		for (styleProp in prefixMap) if (prefixMap.hasOwnProperty(styleProp) && styleProp in style) return prefixedEventNames[eventName] = prefixMap[styleProp];
		return eventName;
	}
	var ANIMATION_END = getVendorPrefixedEventName("animationend"), ANIMATION_ITERATION = getVendorPrefixedEventName("animationiteration"), ANIMATION_START = getVendorPrefixedEventName("animationstart"), TRANSITION_RUN = getVendorPrefixedEventName("transitionrun"), TRANSITION_START = getVendorPrefixedEventName("transitionstart"), TRANSITION_CANCEL = getVendorPrefixedEventName("transitioncancel"), TRANSITION_END = getVendorPrefixedEventName("transitionend"), topLevelEventsToReactNames = /* @__PURE__ */ new Map(), simpleEventPluginEvents = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	simpleEventPluginEvents.push("scrollEnd");
	function registerSimpleEvent(domEventName, reactName) {
		topLevelEventsToReactNames.set(domEventName, reactName);
		registerTwoPhaseEvent(reactName, [domEventName]);
	}
	var globalClientIdCounter$1 = 0;
	function getViewTransitionName(props, instance) {
		if (null != props.name && "auto" !== props.name) return props.name;
		if (null !== instance.autoName) return instance.autoName;
		props = pendingEffectsRoot.identifierPrefix;
		var globalClientId = globalClientIdCounter$1++;
		props = "_" + props + "t_" + globalClientId.toString(32) + "_";
		return instance.autoName = props;
	}
	function getClassNameByType(classByType) {
		if (null == classByType || "string" === typeof classByType) return classByType;
		var className = null, activeTypes = pendingTransitionTypes;
		if (null !== activeTypes) for (var i = 0; i < activeTypes.length; i++) {
			var match = classByType[activeTypes[i]];
			if (null != match) {
				if ("none" === match) return "none";
				className = null == className ? match : className + (" " + match);
			}
		}
		return null == className ? classByType.default : className;
	}
	function getViewTransitionClassName(defaultClass, eventClass) {
		defaultClass = getClassNameByType(defaultClass);
		eventClass = getClassNameByType(eventClass);
		return null == eventClass ? "auto" === defaultClass ? null : defaultClass : "auto" === eventClass ? null : eventClass;
	}
	var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
		if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
			var event = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
				error
			});
			if (!window.dispatchEvent(event)) return;
		} else if ("object" === typeof process && "function" === typeof process.emit) {
			process.emit("uncaughtException", error);
			return;
		}
		console.error(error);
	}, concurrentQueues = [], concurrentQueuesIndex = 0, concurrentlyUpdatedLanes = 0;
	function finishQueueingConcurrentUpdates() {
		for (var endIndex = concurrentQueuesIndex, i = concurrentlyUpdatedLanes = concurrentQueuesIndex = 0; i < endIndex;) {
			var fiber = concurrentQueues[i];
			concurrentQueues[i++] = null;
			var queue = concurrentQueues[i];
			concurrentQueues[i++] = null;
			var update = concurrentQueues[i];
			concurrentQueues[i++] = null;
			var lane = concurrentQueues[i];
			concurrentQueues[i++] = null;
			if (null !== queue && null !== update) {
				var pending = queue.pending;
				null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
				queue.pending = update;
			}
			0 !== lane && markUpdateLaneFromFiberToRoot(fiber, update, lane);
		}
	}
	function enqueueUpdate$1(fiber, queue, update, lane) {
		concurrentQueues[concurrentQueuesIndex++] = fiber;
		concurrentQueues[concurrentQueuesIndex++] = queue;
		concurrentQueues[concurrentQueuesIndex++] = update;
		concurrentQueues[concurrentQueuesIndex++] = lane;
		concurrentlyUpdatedLanes |= lane;
		fiber.lanes |= lane;
		fiber = fiber.alternate;
		null !== fiber && (fiber.lanes |= lane);
	}
	function enqueueConcurrentHookUpdate(fiber, queue, update, lane) {
		enqueueUpdate$1(fiber, queue, update, lane);
		return getRootForUpdatedFiber(fiber);
	}
	function enqueueConcurrentRenderForLane(fiber, lane) {
		enqueueUpdate$1(fiber, null, null, lane);
		return getRootForUpdatedFiber(fiber);
	}
	function markUpdateLaneFromFiberToRoot(sourceFiber, update, lane) {
		sourceFiber.lanes |= lane;
		var alternate = sourceFiber.alternate;
		null !== alternate && (alternate.lanes |= lane);
		for (var isHidden = !1, parent = sourceFiber.return; null !== parent;) parent.childLanes |= lane, alternate = parent.alternate, null !== alternate && (alternate.childLanes |= lane), 22 === parent.tag && (sourceFiber = parent.stateNode, null === sourceFiber || sourceFiber._visibility & 1 || (isHidden = !0)), sourceFiber = parent, parent = parent.return;
		return 3 === sourceFiber.tag ? (parent = sourceFiber.stateNode, isHidden && null !== update && (isHidden = 31 - clz32(lane), sourceFiber = parent.hiddenUpdates, alternate = sourceFiber[isHidden], null === alternate ? sourceFiber[isHidden] = [update] : alternate.push(update), update.lane = lane | 536870912), parent) : null;
	}
	function getRootForUpdatedFiber(sourceFiber) {
		if (50 < nestedUpdateCount) throw nestedUpdateCount = 0, rootWithNestedUpdates = null, Error(formatProdErrorMessage(185));
		for (var parent = sourceFiber.return; null !== parent;) sourceFiber = parent, parent = sourceFiber.return;
		return 3 === sourceFiber.tag ? sourceFiber.stateNode : null;
	}
	var emptyContextObject = {};
	function FiberNode(tag, pendingProps, key, mode) {
		this.tag = tag;
		this.key = key;
		this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null;
		this.index = 0;
		this.refCleanup = this.ref = null;
		this.pendingProps = pendingProps;
		this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null;
		this.mode = mode;
		this.subtreeFlags = this.flags = 0;
		this.deletions = null;
		this.childLanes = this.lanes = 0;
		this.alternate = null;
	}
	function createFiberImplClass(tag, pendingProps, key, mode) {
		return new FiberNode(tag, pendingProps, key, mode);
	}
	function shouldConstruct(Component) {
		Component = Component.prototype;
		return !(!Component || !Component.isReactComponent);
	}
	function createWorkInProgress(current, pendingProps) {
		var workInProgress = current.alternate;
		null === workInProgress ? (workInProgress = createFiberImplClass(current.tag, pendingProps, current.key, current.mode), workInProgress.elementType = current.elementType, workInProgress.type = current.type, workInProgress.stateNode = current.stateNode, workInProgress.alternate = current, current.alternate = workInProgress) : (workInProgress.pendingProps = pendingProps, workInProgress.type = current.type, workInProgress.flags = 0, workInProgress.subtreeFlags = 0, workInProgress.deletions = null);
		workInProgress.flags = current.flags & 0x47f00000;
		workInProgress.childLanes = current.childLanes;
		workInProgress.lanes = current.lanes;
		workInProgress.child = current.child;
		workInProgress.memoizedProps = current.memoizedProps;
		workInProgress.memoizedState = current.memoizedState;
		workInProgress.updateQueue = current.updateQueue;
		pendingProps = current.dependencies;
		workInProgress.dependencies = null === pendingProps ? null : {
			lanes: pendingProps.lanes,
			firstContext: pendingProps.firstContext
		};
		workInProgress.sibling = current.sibling;
		workInProgress.index = current.index;
		workInProgress.ref = current.ref;
		workInProgress.refCleanup = current.refCleanup;
		return workInProgress;
	}
	function resetWorkInProgress(workInProgress, renderLanes) {
		workInProgress.flags &= 0x47f00002;
		var current = workInProgress.alternate;
		null === current ? (workInProgress.childLanes = 0, workInProgress.lanes = renderLanes, workInProgress.child = null, workInProgress.subtreeFlags = 0, workInProgress.memoizedProps = null, workInProgress.memoizedState = null, workInProgress.updateQueue = null, workInProgress.dependencies = null, workInProgress.stateNode = null) : (workInProgress.childLanes = current.childLanes, workInProgress.lanes = current.lanes, workInProgress.child = current.child, workInProgress.subtreeFlags = 0, workInProgress.deletions = null, workInProgress.memoizedProps = current.memoizedProps, workInProgress.memoizedState = current.memoizedState, workInProgress.updateQueue = current.updateQueue, workInProgress.type = current.type, renderLanes = current.dependencies, workInProgress.dependencies = null === renderLanes ? null : {
			lanes: renderLanes.lanes,
			firstContext: renderLanes.firstContext
		});
		return workInProgress;
	}
	function createFiberFromTypeAndProps(type, key, pendingProps, owner, mode, lanes) {
		var fiberTag = 0;
		owner = type;
		if ("function" === typeof owner) shouldConstruct(owner) && (fiberTag = 1);
		else if ("string" === typeof owner) fiberTag = isHostHoistableType(type, pendingProps, contextStackCursor.current) ? 26 : "html" === type || "head" === type || "body" === type ? 27 : 5;
		else a: switch (owner) {
			case REACT_ACTIVITY_TYPE: return type = createFiberImplClass(31, pendingProps, key, mode), type.elementType = REACT_ACTIVITY_TYPE, type.lanes = lanes, type;
			case REACT_FRAGMENT_TYPE: return createFiberFromFragment(pendingProps.children, mode, lanes, key);
			case REACT_STRICT_MODE_TYPE:
				fiberTag = 8;
				mode |= 24;
				break;
			case REACT_PROFILER_TYPE: return type = createFiberImplClass(12, pendingProps, key, mode | 2), type.elementType = REACT_PROFILER_TYPE, type.lanes = lanes, type;
			case REACT_SUSPENSE_TYPE: return type = createFiberImplClass(13, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_TYPE, type.lanes = lanes, type;
			case REACT_SUSPENSE_LIST_TYPE: return type = createFiberImplClass(19, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_LIST_TYPE, type.lanes = lanes, type;
			case REACT_LEGACY_HIDDEN_TYPE:
			case REACT_VIEW_TRANSITION_TYPE: return type = mode | 32, type = createFiberImplClass(30, pendingProps, key, type), type.elementType = REACT_VIEW_TRANSITION_TYPE, type.lanes = lanes, type.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, type;
			default:
				if ("object" === typeof owner && null !== owner) switch (owner.$$typeof) {
					case REACT_CONTEXT_TYPE:
						fiberTag = 10;
						break a;
					case REACT_CONSUMER_TYPE:
						fiberTag = 9;
						break a;
					case REACT_FORWARD_REF_TYPE:
						fiberTag = 11;
						break a;
					case REACT_MEMO_TYPE:
						fiberTag = 14;
						break a;
					case REACT_LAZY_TYPE:
						fiberTag = 16;
						owner = null;
						break a;
				}
				fiberTag = 29;
				pendingProps = Error(formatProdErrorMessage(130, null === type ? "null" : typeof type, ""));
				owner = null;
		}
		key = createFiberImplClass(fiberTag, pendingProps, key, mode);
		key.elementType = type;
		key.type = owner;
		key.lanes = lanes;
		return key;
	}
	function createFiberFromFragment(elements, mode, lanes, key) {
		elements = createFiberImplClass(7, elements, key, mode);
		elements.lanes = lanes;
		return elements;
	}
	function createFiberFromText(content, mode, lanes) {
		content = createFiberImplClass(6, content, null, mode);
		content.lanes = lanes;
		return content;
	}
	function createFiberFromDehydratedFragment(dehydratedNode) {
		var fiber = createFiberImplClass(18, null, null, 0);
		fiber.stateNode = dehydratedNode;
		return fiber;
	}
	function createFiberFromPortal(portal, mode, lanes) {
		mode = createFiberImplClass(4, null !== portal.children ? portal.children : [], portal.key, mode);
		mode.lanes = lanes;
		mode.stateNode = {
			containerInfo: portal.containerInfo,
			pendingChildren: null,
			implementation: portal.implementation
		};
		return mode;
	}
	var CapturedStacks = /* @__PURE__ */ new WeakMap();
	function createCapturedValueAtFiber(value, source) {
		if ("object" === typeof value && null !== value) {
			var existing = CapturedStacks.get(value);
			if (void 0 !== existing) return existing;
			source = {
				value,
				source,
				stack: getStackByFiberInDevAndProd(source)
			};
			CapturedStacks.set(value, source);
			return source;
		}
		return {
			value,
			source,
			stack: getStackByFiberInDevAndProd(source)
		};
	}
	var forkStack = [], forkStackIndex = 0, treeForkProvider = null, treeForkCount = 0, idStack = [], idStackIndex = 0, treeContextProvider = null, treeContextId = 1, treeContextOverflow = "";
	function pushTreeFork(workInProgress, totalChildren) {
		forkStack[forkStackIndex++] = treeForkCount;
		forkStack[forkStackIndex++] = treeForkProvider;
		treeForkProvider = workInProgress;
		treeForkCount = totalChildren;
	}
	function pushTreeId(workInProgress, totalChildren, index) {
		idStack[idStackIndex++] = treeContextId;
		idStack[idStackIndex++] = treeContextOverflow;
		idStack[idStackIndex++] = treeContextProvider;
		treeContextProvider = workInProgress;
		var baseIdWithLeadingBit = treeContextId;
		workInProgress = treeContextOverflow;
		var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
		baseIdWithLeadingBit &= ~(1 << baseLength);
		index += 1;
		var length = 32 - clz32(totalChildren) + baseLength;
		if (30 < length) {
			var numberOfOverflowBits = baseLength - baseLength % 5;
			length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32);
			baseIdWithLeadingBit >>= numberOfOverflowBits;
			baseLength -= numberOfOverflowBits;
			treeContextId = 1 << 32 - clz32(totalChildren) + baseLength | index << baseLength | baseIdWithLeadingBit;
			treeContextOverflow = length + workInProgress;
		} else treeContextId = 1 << length | index << baseLength | baseIdWithLeadingBit, treeContextOverflow = workInProgress;
	}
	function pushMaterializedTreeId(workInProgress) {
		null !== workInProgress.return && (pushTreeFork(workInProgress, 1), pushTreeId(workInProgress, 1, 0));
	}
	function popTreeContext(workInProgress) {
		for (; workInProgress === treeForkProvider;) treeForkProvider = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null, treeForkCount = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null;
		for (; workInProgress === treeContextProvider;) treeContextProvider = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextOverflow = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextId = idStack[--idStackIndex], idStack[idStackIndex] = null;
	}
	function restoreSuspendedTreeContext(workInProgress, suspendedContext) {
		idStack[idStackIndex++] = treeContextId;
		idStack[idStackIndex++] = treeContextOverflow;
		idStack[idStackIndex++] = treeContextProvider;
		treeContextId = suspendedContext.id;
		treeContextOverflow = suspendedContext.overflow;
		treeContextProvider = workInProgress;
	}
	var hydrationParentFiber = null, nextHydratableInstance = null, isHydrating = !1, hydrationErrors = null, rootOrSingletonContext = !1, HydrationMismatchException = Error(formatProdErrorMessage(519));
	function throwOnHydrationMismatch(fiber) {
		queueHydrationError(createCapturedValueAtFiber(Error(formatProdErrorMessage(418, 1 < arguments.length && void 0 !== arguments[1] && arguments[1] ? "text" : "HTML", "")), fiber));
		throw HydrationMismatchException;
	}
	function prepareToHydrateHostInstance(fiber) {
		var instance = fiber.stateNode, type = fiber.type, props = fiber.memoizedProps;
		instance[internalInstanceKey] = fiber;
		instance[internalPropsKey] = props;
		switch (type) {
			case "dialog":
				listenToNonDelegatedEvent("cancel", instance);
				listenToNonDelegatedEvent("close", instance);
				break;
			case "iframe":
			case "object":
			case "embed":
				listenToNonDelegatedEvent("load", instance);
				break;
			case "video":
			case "audio":
				for (type = 0; type < mediaEventTypes.length; type++) listenToNonDelegatedEvent(mediaEventTypes[type], instance);
				break;
			case "source":
				listenToNonDelegatedEvent("error", instance);
				break;
			case "img":
			case "image":
			case "link":
				listenToNonDelegatedEvent("error", instance);
				listenToNonDelegatedEvent("load", instance);
				break;
			case "details":
				listenToNonDelegatedEvent("toggle", instance);
				break;
			case "input":
				listenToNonDelegatedEvent("invalid", instance);
				initInput(instance, props.value, props.defaultValue, props.checked, props.defaultChecked, props.type, props.name, !0);
				break;
			case "select":
				listenToNonDelegatedEvent("invalid", instance);
				break;
			case "textarea": listenToNonDelegatedEvent("invalid", instance), initTextarea(instance, props.value, props.defaultValue, props.children);
		}
		type = props.children;
		"string" !== typeof type && "number" !== typeof type && "bigint" !== typeof type || instance.textContent === "" + type || !0 === props.suppressHydrationWarning || checkForUnmatchedText(instance.textContent, type) ? (null != props.popover && (listenToNonDelegatedEvent("beforetoggle", instance), listenToNonDelegatedEvent("toggle", instance)), null != props.onScroll && listenToNonDelegatedEvent("scroll", instance), null != props.onScrollEnd && listenToNonDelegatedEvent("scrollend", instance), null != props.onClick && (instance.onclick = noop$1), instance = !0) : instance = !1;
		instance || throwOnHydrationMismatch(fiber, !0);
	}
	function popToNextHostParent(fiber) {
		for (hydrationParentFiber = fiber.return; hydrationParentFiber;) switch (hydrationParentFiber.tag) {
			case 5:
			case 31:
			case 13:
				rootOrSingletonContext = !1;
				return;
			case 27:
			case 3:
				rootOrSingletonContext = !0;
				return;
			default: hydrationParentFiber = hydrationParentFiber.return;
		}
	}
	function popHydrationState(fiber) {
		if (fiber !== hydrationParentFiber) return !1;
		if (!isHydrating) return popToNextHostParent(fiber), isHydrating = !0, !1;
		var tag = fiber.tag, JSCompiler_temp;
		if (JSCompiler_temp = 3 !== tag && 27 !== tag) {
			if (JSCompiler_temp = 5 === tag) JSCompiler_temp = fiber.type, JSCompiler_temp = !("form" !== JSCompiler_temp && "button" !== JSCompiler_temp) || shouldSetTextContent(fiber.type, fiber.memoizedProps);
			JSCompiler_temp = !JSCompiler_temp;
		}
		JSCompiler_temp && nextHydratableInstance && throwOnHydrationMismatch(fiber);
		popToNextHostParent(fiber);
		if (13 === tag) {
			fiber = fiber.memoizedState;
			fiber = null !== fiber ? fiber.dehydrated : null;
			if (!fiber) throw Error(formatProdErrorMessage(317));
			nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
		} else if (31 === tag) {
			fiber = fiber.memoizedState;
			fiber = null !== fiber ? fiber.dehydrated : null;
			if (!fiber) throw Error(formatProdErrorMessage(317));
			nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
		} else 27 === tag ? (tag = nextHydratableInstance, isSingletonScope(fiber.type) ? (fiber = previousHydratableOnEnteringScopedSingleton, previousHydratableOnEnteringScopedSingleton = null, nextHydratableInstance = fiber) : nextHydratableInstance = tag) : nextHydratableInstance = hydrationParentFiber ? getNextHydratable(fiber.stateNode.nextSibling) : null;
		return !0;
	}
	function resetHydrationState() {
		nextHydratableInstance = hydrationParentFiber = null;
		isHydrating = !1;
	}
	function upgradeHydrationErrorsToRecoverable() {
		var queuedErrors = hydrationErrors;
		null !== queuedErrors && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = queuedErrors : workInProgressRootRecoverableErrors.push.apply(workInProgressRootRecoverableErrors, queuedErrors), hydrationErrors = null);
		return queuedErrors;
	}
	function queueHydrationError(error) {
		null === hydrationErrors ? hydrationErrors = [error] : hydrationErrors.push(error);
	}
	var valueCursor = createCursor(null), currentlyRenderingFiber$1 = null, lastContextDependency = null;
	function pushProvider(providerFiber, context, nextValue) {
		push(valueCursor, context._currentValue);
		context._currentValue = nextValue;
	}
	function popProvider(context) {
		context._currentValue = valueCursor.current;
		pop(valueCursor);
	}
	function scheduleContextWorkOnParentPath(parent, renderLanes, propagationRoot) {
		for (; null !== parent;) {
			var alternate = parent.alternate;
			(parent.childLanes & renderLanes) !== renderLanes ? (parent.childLanes |= renderLanes, null !== alternate && (alternate.childLanes |= renderLanes)) : null !== alternate && (alternate.childLanes & renderLanes) !== renderLanes && (alternate.childLanes |= renderLanes);
			if (parent === propagationRoot) break;
			parent = parent.return;
		}
	}
	function propagateContextChanges(workInProgress, contexts, renderLanes, forcePropagateEntireTree) {
		var fiber = workInProgress.child;
		null !== fiber && (fiber.return = workInProgress);
		for (; null !== fiber;) {
			var list = fiber.dependencies;
			if (null !== list) {
				var nextFiber = fiber.child;
				list = list.firstContext;
				a: for (; null !== list;) {
					var dependency = list;
					list = fiber;
					for (var i = 0; i < contexts.length; i++) if (dependency.context === contexts[i]) {
						list.lanes |= renderLanes;
						dependency = list.alternate;
						null !== dependency && (dependency.lanes |= renderLanes);
						scheduleContextWorkOnParentPath(list.return, renderLanes, workInProgress);
						forcePropagateEntireTree || (nextFiber = null);
						break a;
					}
					list = dependency.next;
				}
			} else if (18 === fiber.tag) {
				nextFiber = fiber.return;
				if (null === nextFiber) throw Error(formatProdErrorMessage(341));
				nextFiber.lanes |= renderLanes;
				list = nextFiber.alternate;
				null !== list && (list.lanes |= renderLanes);
				scheduleContextWorkOnParentPath(nextFiber, renderLanes, workInProgress);
				nextFiber = null;
			} else 13 === fiber.tag && null !== fiber.memoizedState && null === fiber.memoizedState.dehydrated ? (fiber.lanes |= renderLanes, nextFiber = fiber.alternate, null !== nextFiber && (nextFiber.lanes |= renderLanes), scheduleContextWorkOnParentPath(fiber.return, renderLanes, workInProgress), nextFiber = fiber.child, nextFiber = null !== nextFiber ? nextFiber.sibling : null) : nextFiber = fiber.child;
			if (null !== nextFiber) nextFiber.return = fiber;
			else for (nextFiber = fiber; null !== nextFiber;) {
				if (nextFiber === workInProgress) {
					nextFiber = null;
					break;
				}
				fiber = nextFiber.sibling;
				if (null !== fiber) {
					fiber.return = nextFiber.return;
					nextFiber = fiber;
					break;
				}
				nextFiber = nextFiber.return;
			}
			fiber = nextFiber;
		}
	}
	function propagateParentContextChanges(current, workInProgress, renderLanes, forcePropagateEntireTree) {
		current = null;
		for (var parent = workInProgress, isInsidePropagationBailout = !1; null !== parent;) {
			if (!isInsidePropagationBailout) {
				if (0 !== (parent.flags & 524288)) isInsidePropagationBailout = !0;
				else if (0 !== (parent.flags & 262144)) break;
			}
			if (10 === parent.tag) {
				var currentParent = parent.alternate;
				if (null === currentParent) throw Error(formatProdErrorMessage(387));
				currentParent = currentParent.memoizedProps;
				if (null !== currentParent) {
					var context = parent.type;
					objectIs(parent.pendingProps.value, currentParent.value) || (null !== current ? current.push(context) : current = [context]);
				}
			} else if (parent === hostTransitionProviderCursor.current) {
				currentParent = parent.alternate;
				if (null === currentParent) throw Error(formatProdErrorMessage(387));
				currentParent.memoizedState.memoizedState !== parent.memoizedState.memoizedState && (null !== current ? current.push(HostTransitionContext) : current = [HostTransitionContext]);
			}
			parent = parent.return;
		}
		null !== current && propagateContextChanges(workInProgress, current, renderLanes, forcePropagateEntireTree);
		workInProgress.flags |= 262144;
		return null !== current;
	}
	function checkIfContextChanged(currentDependencies) {
		for (currentDependencies = currentDependencies.firstContext; null !== currentDependencies;) {
			if (!objectIs(currentDependencies.context._currentValue, currentDependencies.memoizedValue)) return !0;
			currentDependencies = currentDependencies.next;
		}
		return !1;
	}
	function prepareToReadContext(workInProgress) {
		currentlyRenderingFiber$1 = workInProgress;
		lastContextDependency = null;
		workInProgress = workInProgress.dependencies;
		null !== workInProgress && (workInProgress.firstContext = null);
	}
	function readContext(context) {
		return readContextForConsumer(currentlyRenderingFiber$1, context);
	}
	function readContextDuringReconciliation(consumer, context) {
		null === currentlyRenderingFiber$1 && prepareToReadContext(consumer);
		return readContextForConsumer(consumer, context);
	}
	function readContextForConsumer(consumer, context) {
		var value = context._currentValue;
		context = {
			context,
			memoizedValue: value,
			next: null
		};
		if (null === lastContextDependency) {
			if (null === consumer) throw Error(formatProdErrorMessage(308));
			lastContextDependency = context;
			consumer.dependencies = {
				lanes: 0,
				firstContext: context
			};
			consumer.flags |= 524288;
		} else lastContextDependency = lastContextDependency.next = context;
		return value;
	}
	var AbortControllerLocal = "undefined" !== typeof AbortController ? AbortController : function() {
		var listeners = [], signal = this.signal = {
			aborted: !1,
			addEventListener: function(type, listener) {
				listeners.push(listener);
			}
		};
		this.abort = function() {
			signal.aborted = !0;
			listeners.forEach(function(listener) {
				return listener();
			});
		};
	}, scheduleCallback$2 = Scheduler.unstable_scheduleCallback, NormalPriority = Scheduler.unstable_NormalPriority, CacheContext = {
		$$typeof: REACT_CONTEXT_TYPE,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function createCache() {
		return {
			controller: new AbortControllerLocal(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function releaseCache(cache) {
		cache.refCount--;
		0 === cache.refCount && scheduleCallback$2(NormalPriority, function() {
			cache.controller.abort();
		});
	}
	function queueTransitionTypes(root, transitionTypes) {
		if (0 !== (root.pendingLanes & 4194048)) {
			var queued = root.transitionTypes;
			null === queued && (queued = root.transitionTypes = []);
			for (root = 0; root < transitionTypes.length; root++) {
				var transitionType = transitionTypes[root];
				-1 === queued.indexOf(transitionType) && queued.push(transitionType);
			}
		}
	}
	var entangledTransitionTypes = null;
	function claimQueuedTransitionTypes(root) {
		var claimed = root.transitionTypes;
		root.transitionTypes = null;
		return claimed;
	}
	var currentEntangledListeners = null, currentEntangledPendingCount = 0, currentEntangledLane = 0, currentEntangledActionThenable = null;
	function entangleAsyncAction(transition, thenable) {
		if (null === currentEntangledListeners) {
			var entangledListeners = currentEntangledListeners = [];
			currentEntangledPendingCount = 0;
			currentEntangledLane = requestTransitionLane();
			currentEntangledActionThenable = {
				status: "pending",
				value: void 0,
				then: function(resolve) {
					entangledListeners.push(resolve);
				}
			};
		}
		currentEntangledPendingCount++;
		thenable.then(pingEngtangledActionScope, pingEngtangledActionScope);
		return thenable;
	}
	function pingEngtangledActionScope() {
		if (0 === --currentEntangledPendingCount && (entangledTransitionTypes = null, null !== currentEntangledListeners)) {
			null !== currentEntangledActionThenable && (currentEntangledActionThenable.status = "fulfilled");
			var listeners = currentEntangledListeners;
			currentEntangledListeners = null;
			currentEntangledLane = 0;
			currentEntangledActionThenable = null;
			for (var i = 0; i < listeners.length; i++) (0, listeners[i])();
		}
	}
	function chainThenableValue(thenable, result) {
		var listeners = [], thenableWithOverride = {
			status: "pending",
			value: null,
			reason: null,
			then: function(resolve) {
				listeners.push(resolve);
			}
		};
		thenable.then(function() {
			thenableWithOverride.status = "fulfilled";
			thenableWithOverride.value = result;
			for (var i = 0; i < listeners.length; i++) (0, listeners[i])(result);
		}, function(error) {
			thenableWithOverride.status = "rejected";
			thenableWithOverride.reason = error;
			for (error = 0; error < listeners.length; error++) (0, listeners[error])(void 0);
		});
		return thenableWithOverride;
	}
	var prevOnStartTransitionFinish = ReactSharedInternals.S;
	ReactSharedInternals.S = function(transition, returnValue) {
		globalMostRecentTransitionTime = now();
		"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && entangleAsyncAction(transition, returnValue);
		if (null !== entangledTransitionTypes) for (var root$28 = firstScheduledRoot; null !== root$28;) queueTransitionTypes(root$28, entangledTransitionTypes), root$28 = root$28.next;
		root$28 = transition.types;
		if (null !== root$28) {
			for (var root$29 = firstScheduledRoot; null !== root$29;) queueTransitionTypes(root$29, root$28), root$29 = root$29.next;
			if (0 !== currentEntangledLane) {
				root$29 = entangledTransitionTypes;
				null === root$29 && (root$29 = entangledTransitionTypes = []);
				for (var i = 0; i < root$28.length; i++) {
					var transitionType = root$28[i];
					-1 === root$29.indexOf(transitionType) && root$29.push(transitionType);
				}
			}
		}
		null !== prevOnStartTransitionFinish && prevOnStartTransitionFinish(transition, returnValue);
	};
	var resumedCache = createCursor(null);
	function peekCacheFromPool() {
		var cacheResumedFromPreviousRender = resumedCache.current;
		return null !== cacheResumedFromPreviousRender ? cacheResumedFromPreviousRender : workInProgressRoot.pooledCache;
	}
	function pushTransition(offscreenWorkInProgress, prevCachePool) {
		null === prevCachePool ? push(resumedCache, resumedCache.current) : push(resumedCache, prevCachePool.pool);
	}
	function getSuspendedCache() {
		var cacheFromPool = peekCacheFromPool();
		return null === cacheFromPool ? null : {
			parent: CacheContext._currentValue,
			pool: cacheFromPool
		};
	}
	var SuspenseException = Error(formatProdErrorMessage(460)), SuspenseyCommitException = Error(formatProdErrorMessage(474)), SuspenseActionException = Error(formatProdErrorMessage(542)), noopSuspenseyCommitThenable = { then: function() {} };
	function isThenableResolved(thenable) {
		thenable = thenable.status;
		return "fulfilled" === thenable || "rejected" === thenable;
	}
	function trackUsedThenable(thenableState, thenable, index) {
		index = thenableState[index];
		void 0 === index ? thenableState.push(thenable) : index !== thenable && (thenable.then(noop$1, noop$1), thenable = index);
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected":
				thenableState = thenable.reason;
				checkIfUseWrappedInAsyncCatch(thenableState);
				if (void 0 === thenableState && !("reason" in thenable)) throw Error(formatProdErrorMessage(600));
				throw thenableState;
			default:
				if ("string" === typeof thenable.status) thenable.then(noop$1, noop$1);
				else {
					thenableState = workInProgressRoot;
					if (null !== thenableState && 100 < thenableState.shellSuspendCounter) throw Error(formatProdErrorMessage(482));
					thenableState = thenable;
					thenableState.status = "pending";
					thenableState.then(function(fulfilledValue) {
						if ("pending" === thenable.status) {
							var fulfilledThenable = thenable;
							fulfilledThenable.status = "fulfilled";
							fulfilledThenable.value = fulfilledValue;
						}
					}, function(error) {
						if ("pending" === thenable.status) {
							var rejectedThenable = thenable;
							rejectedThenable.status = "rejected";
							rejectedThenable.reason = error;
						}
					});
				}
				switch (thenable.status) {
					case "fulfilled": return thenable.value;
					case "rejected": throw thenableState = thenable.reason, checkIfUseWrappedInAsyncCatch(thenableState), thenableState;
				}
				suspendedThenable = thenable;
				throw SuspenseException;
		}
	}
	function resolveLazy(lazyType) {
		try {
			return (0, lazyType._init)(lazyType._payload);
		} catch (x) {
			if (null !== x && "object" === typeof x && "function" === typeof x.then) throw suspendedThenable = x, SuspenseException;
			throw x;
		}
	}
	var suspendedThenable = null;
	function getSuspendedThenable() {
		if (null === suspendedThenable) throw Error(formatProdErrorMessage(459));
		var thenable = suspendedThenable;
		suspendedThenable = null;
		return thenable;
	}
	function checkIfUseWrappedInAsyncCatch(rejectedReason) {
		if (rejectedReason === SuspenseException || rejectedReason === SuspenseActionException) throw Error(formatProdErrorMessage(483));
	}
	var thenableState$1 = null, thenableIndexCounter$1 = 0;
	function unwrapThenable(thenable) {
		var index = thenableIndexCounter$1;
		thenableIndexCounter$1 += 1;
		null === thenableState$1 && (thenableState$1 = []);
		return trackUsedThenable(thenableState$1, thenable, index);
	}
	function coerceRef(workInProgress, element) {
		element = element.props.ref;
		workInProgress.ref = void 0 !== element ? element : null;
	}
	function throwOnInvalidObjectTypeImpl(returnFiber, newChild) {
		if (newChild.$$typeof === REACT_LEGACY_ELEMENT_TYPE) throw Error(formatProdErrorMessage(525));
		returnFiber = Object.prototype.toString.call(newChild);
		throw Error(formatProdErrorMessage(31, "[object Object]" === returnFiber ? "object with keys {" + Object.keys(newChild).join(", ") + "}" : returnFiber));
	}
	function createChildReconciler(shouldTrackSideEffects) {
		function deleteChild(returnFiber, childToDelete) {
			if (shouldTrackSideEffects) {
				var deletions = returnFiber.deletions;
				null === deletions ? (returnFiber.deletions = [childToDelete], returnFiber.flags |= 16) : deletions.push(childToDelete);
			}
		}
		function deleteRemainingChildren(returnFiber, currentFirstChild) {
			if (!shouldTrackSideEffects) return null;
			for (; null !== currentFirstChild;) deleteChild(returnFiber, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
			return null;
		}
		function mapRemainingChildren(currentFirstChild) {
			for (var existingChildren = /* @__PURE__ */ new Map(); null !== currentFirstChild;) null === currentFirstChild.key ? existingChildren.set(currentFirstChild.index, currentFirstChild) : existingChildren.set(currentFirstChild.key, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
			return existingChildren;
		}
		function useFiber(fiber, pendingProps) {
			fiber = createWorkInProgress(fiber, pendingProps);
			fiber.index = 0;
			fiber.sibling = null;
			return fiber;
		}
		function placeChild(newFiber, lastPlacedIndex, newIndex) {
			newFiber.index = newIndex;
			if (!shouldTrackSideEffects) return newFiber.flags |= 1048576, lastPlacedIndex;
			newIndex = newFiber.alternate;
			if (null !== newIndex) return newIndex = newIndex.index, newIndex < lastPlacedIndex ? (newFiber.flags |= 2, lastPlacedIndex) : newIndex;
			newFiber.flags |= 0x8000002;
			return lastPlacedIndex;
		}
		function placeSingleChild(newFiber) {
			shouldTrackSideEffects && null === newFiber.alternate && (newFiber.flags |= 0x8000002);
			return newFiber;
		}
		function updateTextNode(returnFiber, current, textContent, lanes) {
			if (null === current || 6 !== current.tag) return current = createFiberFromText(textContent, returnFiber.mode, lanes), current.return = returnFiber, current;
			current = useFiber(current, textContent);
			current.return = returnFiber;
			return current;
		}
		function updateElement(returnFiber, current, element, lanes) {
			var elementType = element.type;
			if (elementType === REACT_FRAGMENT_TYPE) return returnFiber = updateFragment(returnFiber, current, element.props.children, lanes, element.key), coerceRef(returnFiber, element), returnFiber;
			if (null !== current && (current.elementType === elementType || "object" === typeof elementType && null !== elementType && elementType.$$typeof === REACT_LAZY_TYPE && resolveLazy(elementType) === current.type)) return current = useFiber(current, element.props), coerceRef(current, element), current.return = returnFiber, current;
			current = createFiberFromTypeAndProps(element.type, element.key, element.props, null, returnFiber.mode, lanes);
			coerceRef(current, element);
			current.return = returnFiber;
			return current;
		}
		function updatePortal(returnFiber, current, portal, lanes) {
			if (null === current || 4 !== current.tag || current.stateNode.containerInfo !== portal.containerInfo || current.stateNode.implementation !== portal.implementation) return current = createFiberFromPortal(portal, returnFiber.mode, lanes), current.return = returnFiber, current;
			current = useFiber(current, portal.children || []);
			current.return = returnFiber;
			return current;
		}
		function updateFragment(returnFiber, current, fragment, lanes, key) {
			if (null === current || 7 !== current.tag) return current = createFiberFromFragment(fragment, returnFiber.mode, lanes, key), current.return = returnFiber, current;
			current = useFiber(current, fragment);
			current.return = returnFiber;
			return current;
		}
		function createChild(returnFiber, newChild, lanes) {
			if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return newChild = createFiberFromText("" + newChild, returnFiber.mode, lanes), newChild.return = returnFiber, newChild;
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE: return lanes = createFiberFromTypeAndProps(newChild.type, newChild.key, newChild.props, null, returnFiber.mode, lanes), coerceRef(lanes, newChild), lanes.return = returnFiber, lanes;
					case REACT_PORTAL_TYPE: return newChild = createFiberFromPortal(newChild, returnFiber.mode, lanes), newChild.return = returnFiber, newChild;
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), createChild(returnFiber, newChild, lanes);
				}
				if (isArrayImpl(newChild) || getIteratorFn(newChild)) return newChild = createFiberFromFragment(newChild, returnFiber.mode, lanes, null), newChild.return = returnFiber, newChild;
				if ("function" === typeof newChild.then) return createChild(returnFiber, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return createChild(returnFiber, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return null;
		}
		function updateSlot(returnFiber, oldFiber, newChild, lanes) {
			var key = null !== oldFiber ? oldFiber.key : null;
			if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return null !== key ? null : updateTextNode(returnFiber, oldFiber, "" + newChild, lanes);
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE: return newChild.key === key ? updateElement(returnFiber, oldFiber, newChild, lanes) : null;
					case REACT_PORTAL_TYPE: return newChild.key === key ? updatePortal(returnFiber, oldFiber, newChild, lanes) : null;
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), updateSlot(returnFiber, oldFiber, newChild, lanes);
				}
				if (isArrayImpl(newChild) || getIteratorFn(newChild)) return null !== key ? null : updateFragment(returnFiber, oldFiber, newChild, lanes, null);
				if ("function" === typeof newChild.then) return updateSlot(returnFiber, oldFiber, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return updateSlot(returnFiber, oldFiber, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return null;
		}
		function updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes) {
			if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return existingChildren = existingChildren.get(newIdx) || null, updateTextNode(returnFiber, existingChildren, "" + newChild, lanes);
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE: return existingChildren = existingChildren.get(null === newChild.key ? newIdx : newChild.key) || null, updateElement(returnFiber, existingChildren, newChild, lanes);
					case REACT_PORTAL_TYPE: return existingChildren = existingChildren.get(null === newChild.key ? newIdx : newChild.key) || null, updatePortal(returnFiber, existingChildren, newChild, lanes);
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes);
				}
				if (isArrayImpl(newChild) || getIteratorFn(newChild)) return existingChildren = existingChildren.get(newIdx) || null, updateFragment(returnFiber, existingChildren, newChild, lanes, null);
				if ("function" === typeof newChild.then) return updateFromMap(existingChildren, returnFiber, newIdx, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return updateFromMap(existingChildren, returnFiber, newIdx, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return null;
		}
		function reconcileChildrenArray(returnFiber, currentFirstChild, newChildren, lanes) {
			for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null; null !== oldFiber && newIdx < newChildren.length; newIdx++) {
				oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
				var newFiber = updateSlot(returnFiber, oldFiber, newChildren[newIdx], lanes);
				if (null === newFiber) {
					null === oldFiber && (oldFiber = nextOldFiber);
					break;
				}
				shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
				currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
				null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
				previousNewFiber = newFiber;
				oldFiber = nextOldFiber;
			}
			if (newIdx === newChildren.length) return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
			if (null === oldFiber) {
				for (; newIdx < newChildren.length; newIdx++) oldFiber = createChild(returnFiber, newChildren[newIdx], lanes), null !== oldFiber && (currentFirstChild = placeChild(oldFiber, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = oldFiber : previousNewFiber.sibling = oldFiber, previousNewFiber = oldFiber);
				isHydrating && pushTreeFork(returnFiber, newIdx);
				return resultingFirstChild;
			}
			for (oldFiber = mapRemainingChildren(oldFiber); newIdx < newChildren.length; newIdx++) nextOldFiber = updateFromMap(oldFiber, returnFiber, newIdx, newChildren[newIdx], lanes), null !== nextOldFiber && (shouldTrackSideEffects && (newFiber = nextOldFiber.alternate, null !== newFiber && oldFiber.delete(null === newFiber.key ? newIdx : newFiber.key)), currentFirstChild = placeChild(nextOldFiber, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = nextOldFiber : previousNewFiber.sibling = nextOldFiber, previousNewFiber = nextOldFiber);
			shouldTrackSideEffects && oldFiber.forEach(function(child) {
				return deleteChild(returnFiber, child);
			});
			isHydrating && pushTreeFork(returnFiber, newIdx);
			return resultingFirstChild;
		}
		function reconcileChildrenIterator(returnFiber, currentFirstChild, newChildren, lanes) {
			if (null == newChildren) throw Error(formatProdErrorMessage(151));
			for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null, step = newChildren.next(); null !== oldFiber && !step.done; newIdx++, step = newChildren.next()) {
				oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
				var newFiber = updateSlot(returnFiber, oldFiber, step.value, lanes);
				if (null === newFiber) {
					null === oldFiber && (oldFiber = nextOldFiber);
					break;
				}
				shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
				currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
				null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
				previousNewFiber = newFiber;
				oldFiber = nextOldFiber;
			}
			if (step.done) return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
			if (null === oldFiber) {
				for (; !step.done; newIdx++, step = newChildren.next()) step = createChild(returnFiber, step.value, lanes), null !== step && (currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
				isHydrating && pushTreeFork(returnFiber, newIdx);
				return resultingFirstChild;
			}
			for (oldFiber = mapRemainingChildren(oldFiber); !step.done; newIdx++, step = newChildren.next()) step = updateFromMap(oldFiber, returnFiber, newIdx, step.value, lanes), null !== step && (shouldTrackSideEffects && (nextOldFiber = step.alternate, null !== nextOldFiber && oldFiber.delete(null === nextOldFiber.key ? newIdx : nextOldFiber.key)), currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
			shouldTrackSideEffects && oldFiber.forEach(function(child) {
				return deleteChild(returnFiber, child);
			});
			isHydrating && pushTreeFork(returnFiber, newIdx);
			return resultingFirstChild;
		}
		function reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes) {
			"object" === typeof newChild && null !== newChild && newChild.type === REACT_FRAGMENT_TYPE && null === newChild.key && void 0 === newChild.props.ref && (newChild = newChild.props.children);
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE:
						a: {
							for (var key = newChild.key; null !== currentFirstChild;) {
								if (currentFirstChild.key === key) {
									key = newChild.type;
									if (key === REACT_FRAGMENT_TYPE) {
										if (7 === currentFirstChild.tag) {
											deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
											lanes = useFiber(currentFirstChild, newChild.props.children);
											coerceRef(lanes, newChild);
											lanes.return = returnFiber;
											returnFiber = lanes;
											break a;
										}
									} else if (currentFirstChild.elementType === key || "object" === typeof key && null !== key && key.$$typeof === REACT_LAZY_TYPE && resolveLazy(key) === currentFirstChild.type) {
										deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
										lanes = useFiber(currentFirstChild, newChild.props);
										coerceRef(lanes, newChild);
										lanes.return = returnFiber;
										returnFiber = lanes;
										break a;
									}
									deleteRemainingChildren(returnFiber, currentFirstChild);
									break;
								} else deleteChild(returnFiber, currentFirstChild);
								currentFirstChild = currentFirstChild.sibling;
							}
							newChild.type === REACT_FRAGMENT_TYPE ? (lanes = createFiberFromFragment(newChild.props.children, returnFiber.mode, lanes, newChild.key), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes) : (lanes = createFiberFromTypeAndProps(newChild.type, newChild.key, newChild.props, null, returnFiber.mode, lanes), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes);
						}
						return placeSingleChild(returnFiber);
					case REACT_PORTAL_TYPE:
						a: {
							for (key = newChild.key; null !== currentFirstChild;) {
								if (currentFirstChild.key === key) if (4 === currentFirstChild.tag && currentFirstChild.stateNode.containerInfo === newChild.containerInfo && currentFirstChild.stateNode.implementation === newChild.implementation) {
									deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
									lanes = useFiber(currentFirstChild, newChild.children || []);
									lanes.return = returnFiber;
									returnFiber = lanes;
									break a;
								} else {
									deleteRemainingChildren(returnFiber, currentFirstChild);
									break;
								}
								else deleteChild(returnFiber, currentFirstChild);
								currentFirstChild = currentFirstChild.sibling;
							}
							lanes = createFiberFromPortal(newChild, returnFiber.mode, lanes);
							lanes.return = returnFiber;
							returnFiber = lanes;
						}
						return placeSingleChild(returnFiber);
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes);
				}
				if (isArrayImpl(newChild)) return reconcileChildrenArray(returnFiber, currentFirstChild, newChild, lanes);
				if (getIteratorFn(newChild)) {
					key = getIteratorFn(newChild);
					if ("function" !== typeof key) throw Error(formatProdErrorMessage(150));
					newChild = key.call(newChild);
					return reconcileChildrenIterator(returnFiber, currentFirstChild, newChild, lanes);
				}
				if ("function" === typeof newChild.then) return reconcileChildFibersImpl(returnFiber, currentFirstChild, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return reconcileChildFibersImpl(returnFiber, currentFirstChild, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return "string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild ? (newChild = "" + newChild, null !== currentFirstChild && 6 === currentFirstChild.tag ? (deleteRemainingChildren(returnFiber, currentFirstChild.sibling), lanes = useFiber(currentFirstChild, newChild), lanes.return = returnFiber, returnFiber = lanes) : (deleteRemainingChildren(returnFiber, currentFirstChild), lanes = createFiberFromText(newChild, returnFiber.mode, lanes), lanes.return = returnFiber, returnFiber = lanes), placeSingleChild(returnFiber)) : deleteRemainingChildren(returnFiber, currentFirstChild);
		}
		return function(returnFiber, currentFirstChild, newChild, lanes) {
			try {
				thenableIndexCounter$1 = 0;
				var firstChildFiber = reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes);
				thenableState$1 = null;
				return firstChildFiber;
			} catch (x) {
				if (x === SuspenseException || x === SuspenseActionException) throw x;
				var fiber = createFiberImplClass(29, x, null, returnFiber.mode);
				fiber.lanes = lanes;
				fiber.return = returnFiber;
				return fiber;
			}
		};
	}
	var reconcileChildFibers = createChildReconciler(!0), mountChildFibers = createChildReconciler(!1), hasForceUpdate = !1;
	function initializeUpdateQueue(fiber) {
		fiber.updateQueue = {
			baseState: fiber.memoizedState,
			firstBaseUpdate: null,
			lastBaseUpdate: null,
			shared: {
				pending: null,
				lanes: 0,
				hiddenCallbacks: null
			},
			callbacks: null
		};
	}
	function cloneUpdateQueue(current, workInProgress) {
		current = current.updateQueue;
		workInProgress.updateQueue === current && (workInProgress.updateQueue = {
			baseState: current.baseState,
			firstBaseUpdate: current.firstBaseUpdate,
			lastBaseUpdate: current.lastBaseUpdate,
			shared: current.shared,
			callbacks: null
		});
	}
	function createUpdate(lane) {
		return {
			lane,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function enqueueUpdate(fiber, update, lane) {
		var updateQueue = fiber.updateQueue;
		if (null === updateQueue) return null;
		updateQueue = updateQueue.shared;
		if (0 !== (executionContext & 2)) {
			var pending = updateQueue.pending;
			null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
			updateQueue.pending = update;
			update = getRootForUpdatedFiber(fiber);
			markUpdateLaneFromFiberToRoot(fiber, null, lane);
			return update;
		}
		enqueueUpdate$1(fiber, updateQueue, update, lane);
		return getRootForUpdatedFiber(fiber);
	}
	function entangleTransitions(root, fiber, lane) {
		fiber = fiber.updateQueue;
		if (null !== fiber && (fiber = fiber.shared, 0 !== (lane & 4194048))) {
			var queueLanes = fiber.lanes;
			queueLanes &= root.pendingLanes;
			lane |= queueLanes;
			fiber.lanes = lane;
			markRootEntangled(root, lane);
		}
	}
	function enqueueCapturedUpdate(workInProgress, capturedUpdate) {
		var queue = workInProgress.updateQueue, current = workInProgress.alternate;
		if (null !== current && (current = current.updateQueue, queue === current)) {
			var newFirst = null, newLast = null;
			queue = queue.firstBaseUpdate;
			if (null !== queue) {
				do {
					var clone = {
						lane: queue.lane,
						tag: queue.tag,
						payload: queue.payload,
						callback: null,
						next: null
					};
					null === newLast ? newFirst = newLast = clone : newLast = newLast.next = clone;
					queue = queue.next;
				} while (null !== queue);
				null === newLast ? newFirst = newLast = capturedUpdate : newLast = newLast.next = capturedUpdate;
			} else newFirst = newLast = capturedUpdate;
			queue = {
				baseState: current.baseState,
				firstBaseUpdate: newFirst,
				lastBaseUpdate: newLast,
				shared: current.shared,
				callbacks: current.callbacks
			};
			workInProgress.updateQueue = queue;
			return;
		}
		workInProgress = queue.lastBaseUpdate;
		null === workInProgress ? queue.firstBaseUpdate = capturedUpdate : workInProgress.next = capturedUpdate;
		queue.lastBaseUpdate = capturedUpdate;
	}
	var didReadFromEntangledAsyncAction = !1;
	function suspendIfUpdateReadFromEntangledAsyncAction() {
		if (didReadFromEntangledAsyncAction) {
			var entangledActionThenable = currentEntangledActionThenable;
			if (null !== entangledActionThenable) throw entangledActionThenable;
		}
	}
	function processUpdateQueue(workInProgress$jscomp$0, props, instance$jscomp$0, renderLanes) {
		didReadFromEntangledAsyncAction = !1;
		var queue = workInProgress$jscomp$0.updateQueue;
		hasForceUpdate = !1;
		var firstBaseUpdate = queue.firstBaseUpdate, lastBaseUpdate = queue.lastBaseUpdate, pendingQueue = queue.shared.pending;
		if (null !== pendingQueue) {
			queue.shared.pending = null;
			var lastPendingUpdate = pendingQueue, firstPendingUpdate = lastPendingUpdate.next;
			lastPendingUpdate.next = null;
			null === lastBaseUpdate ? firstBaseUpdate = firstPendingUpdate : lastBaseUpdate.next = firstPendingUpdate;
			lastBaseUpdate = lastPendingUpdate;
			var current = workInProgress$jscomp$0.alternate;
			null !== current && (current = current.updateQueue, pendingQueue = current.lastBaseUpdate, pendingQueue !== lastBaseUpdate && (null === pendingQueue ? current.firstBaseUpdate = firstPendingUpdate : pendingQueue.next = firstPendingUpdate, current.lastBaseUpdate = lastPendingUpdate));
		}
		if (null !== firstBaseUpdate) {
			var newState = queue.baseState;
			lastBaseUpdate = 0;
			current = firstPendingUpdate = lastPendingUpdate = null;
			pendingQueue = firstBaseUpdate;
			do {
				var updateLane = pendingQueue.lane & -536870913, isHiddenUpdate = updateLane !== pendingQueue.lane;
				if (isHiddenUpdate ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
					0 !== updateLane && updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction = !0);
					null !== current && (current = current.next = {
						lane: 0,
						tag: pendingQueue.tag,
						payload: pendingQueue.payload,
						callback: null,
						next: null
					});
					a: {
						var workInProgress = workInProgress$jscomp$0, update = pendingQueue;
						updateLane = props;
						var instance = instance$jscomp$0;
						switch (update.tag) {
							case 1:
								workInProgress = update.payload;
								if ("function" === typeof workInProgress) {
									newState = workInProgress.call(instance, newState, updateLane);
									break a;
								}
								newState = workInProgress;
								break a;
							case 3: workInProgress.flags = workInProgress.flags & -65537 | 128;
							case 0:
								workInProgress = update.payload;
								updateLane = "function" === typeof workInProgress ? workInProgress.call(instance, newState, updateLane) : workInProgress;
								if (null === updateLane || void 0 === updateLane) break a;
								newState = assign({}, newState, updateLane);
								break a;
							case 2: hasForceUpdate = !0;
						}
					}
					updateLane = pendingQueue.callback;
					null !== updateLane && (workInProgress$jscomp$0.flags |= 64, isHiddenUpdate && (workInProgress$jscomp$0.flags |= 8192), isHiddenUpdate = queue.callbacks, null === isHiddenUpdate ? queue.callbacks = [updateLane] : isHiddenUpdate.push(updateLane));
				} else isHiddenUpdate = {
					lane: updateLane,
					tag: pendingQueue.tag,
					payload: pendingQueue.payload,
					callback: pendingQueue.callback,
					next: null
				}, null === current ? (firstPendingUpdate = current = isHiddenUpdate, lastPendingUpdate = newState) : current = current.next = isHiddenUpdate, lastBaseUpdate |= updateLane;
				pendingQueue = pendingQueue.next;
				if (null === pendingQueue) if (pendingQueue = queue.shared.pending, null === pendingQueue) break;
				else isHiddenUpdate = pendingQueue, pendingQueue = isHiddenUpdate.next, isHiddenUpdate.next = null, queue.lastBaseUpdate = isHiddenUpdate, queue.shared.pending = null;
			} while (1);
			null === current && (lastPendingUpdate = newState);
			queue.baseState = lastPendingUpdate;
			queue.firstBaseUpdate = firstPendingUpdate;
			queue.lastBaseUpdate = current;
			null === firstBaseUpdate && (queue.shared.lanes = 0);
			workInProgressRootSkippedLanes |= lastBaseUpdate;
			workInProgress$jscomp$0.lanes = lastBaseUpdate;
			workInProgress$jscomp$0.memoizedState = newState;
		}
	}
	function callCallback(callback, context) {
		if ("function" !== typeof callback) throw Error(formatProdErrorMessage(191, callback));
		callback.call(context);
	}
	function commitCallbacks(updateQueue, context) {
		var callbacks = updateQueue.callbacks;
		if (null !== callbacks) for (updateQueue.callbacks = null, updateQueue = 0; updateQueue < callbacks.length; updateQueue++) callCallback(callbacks[updateQueue], context);
	}
	var currentTreeHiddenStackCursor = createCursor(null), prevEntangledRenderLanesCursor = createCursor(0);
	function pushHiddenContext(fiber, context) {
		fiber = entangledRenderLanes;
		push(prevEntangledRenderLanesCursor, fiber);
		push(currentTreeHiddenStackCursor, context);
		entangledRenderLanes = fiber | context.baseLanes;
	}
	function reuseHiddenContextOnStack() {
		push(prevEntangledRenderLanesCursor, entangledRenderLanes);
		push(currentTreeHiddenStackCursor, currentTreeHiddenStackCursor.current);
	}
	function popHiddenContext() {
		entangledRenderLanes = prevEntangledRenderLanesCursor.current;
		pop(currentTreeHiddenStackCursor);
		pop(prevEntangledRenderLanesCursor);
	}
	var suspenseHandlerStackCursor = createCursor(null), shellBoundary = null;
	function pushPrimaryTreeSuspenseHandler(handler) {
		var current = handler.alternate;
		push(suspenseStackCursor, suspenseStackCursor.current & 1);
		push(suspenseHandlerStackCursor, handler);
		null === shellBoundary && (null === current || null !== currentTreeHiddenStackCursor.current ? shellBoundary = handler : null !== current.memoizedState && (shellBoundary = handler));
	}
	function pushDehydratedActivitySuspenseHandler(fiber) {
		push(suspenseStackCursor, suspenseStackCursor.current);
		push(suspenseHandlerStackCursor, fiber);
		null === shellBoundary && (shellBoundary = fiber);
	}
	function pushOffscreenSuspenseHandler(fiber) {
		22 === fiber.tag ? (push(suspenseStackCursor, suspenseStackCursor.current), push(suspenseHandlerStackCursor, fiber), null === shellBoundary && (shellBoundary = fiber)) : reuseSuspenseHandlerOnStack();
	}
	function reuseSuspenseHandlerOnStack() {
		push(suspenseStackCursor, suspenseStackCursor.current);
		push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
	}
	function popSuspenseHandler(fiber) {
		pop(suspenseHandlerStackCursor);
		shellBoundary === fiber && (shellBoundary = null);
		pop(suspenseStackCursor);
	}
	var suspenseStackCursor = createCursor(0);
	function pushSuspenseListContext(fiber, newContext) {
		push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
		push(suspenseStackCursor, newContext);
	}
	function popSuspenseListContext(fiber) {
		pop(suspenseStackCursor);
		pop(suspenseHandlerStackCursor);
		shellBoundary === fiber && (shellBoundary = null);
	}
	function findFirstSuspended(row) {
		for (var node = row; null !== node;) {
			if (13 === node.tag) {
				var state = node.memoizedState;
				if (null !== state && (state = state.dehydrated, null === state || isSuspenseInstancePending(state) || isSuspenseInstanceFallback(state))) return node;
			} else if (19 === node.tag && "independent" !== node.memoizedProps.revealOrder) {
				if (0 !== (node.flags & 128)) return node;
			} else if (null !== node.child) {
				node.child.return = node;
				node = node.child;
				continue;
			}
			if (node === row) break;
			for (; null === node.sibling;) {
				if (null === node.return || node.return === row) return null;
				node = node.return;
			}
			node.sibling.return = node.return;
			node = node.sibling;
		}
		return null;
	}
	var renderLanes = 0, currentlyRenderingFiber = null, currentHook = null, workInProgressHook = null, didScheduleRenderPhaseUpdate = !1, didScheduleRenderPhaseUpdateDuringThisPass = !1, shouldDoubleInvokeUserFnsInHooksDEV = !1, localIdCounter = 0, thenableIndexCounter = 0, thenableState = null, globalClientIdCounter = 0;
	function throwInvalidHookError() {
		throw Error(formatProdErrorMessage(321));
	}
	function areHookInputsEqual(nextDeps, prevDeps) {
		if (null === prevDeps) return !1;
		for (var i = 0; i < prevDeps.length && i < nextDeps.length; i++) if (!objectIs(nextDeps[i], prevDeps[i])) return !1;
		return !0;
	}
	function renderWithHooks(current, workInProgress, Component, props, secondArg, nextRenderLanes) {
		renderLanes = nextRenderLanes;
		currentlyRenderingFiber = workInProgress;
		workInProgress.memoizedState = null;
		workInProgress.updateQueue = null;
		workInProgress.lanes = 0;
		ReactSharedInternals.H = null === current || null === current.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate;
		shouldDoubleInvokeUserFnsInHooksDEV = !1;
		nextRenderLanes = Component(props, secondArg);
		shouldDoubleInvokeUserFnsInHooksDEV = !1;
		didScheduleRenderPhaseUpdateDuringThisPass && (nextRenderLanes = renderWithHooksAgain(workInProgress, Component, props, secondArg));
		finishRenderingHooks(current);
		return nextRenderLanes;
	}
	function finishRenderingHooks(current) {
		ReactSharedInternals.H = ContextOnlyDispatcher;
		var didRenderTooFewHooks = null !== currentHook && null !== currentHook.next;
		renderLanes = 0;
		workInProgressHook = currentHook = currentlyRenderingFiber = null;
		didScheduleRenderPhaseUpdate = !1;
		thenableIndexCounter = 0;
		thenableState = null;
		if (didRenderTooFewHooks) throw Error(formatProdErrorMessage(300));
		null === current || didReceiveUpdate || (current = current.dependencies, null !== current && checkIfContextChanged(current) && (didReceiveUpdate = !0));
	}
	function renderWithHooksAgain(workInProgress, Component, props, secondArg) {
		currentlyRenderingFiber = workInProgress;
		var numberOfReRenders = 0;
		do {
			didScheduleRenderPhaseUpdateDuringThisPass && (thenableState = null);
			thenableIndexCounter = 0;
			didScheduleRenderPhaseUpdateDuringThisPass = !1;
			if (25 <= numberOfReRenders) throw Error(formatProdErrorMessage(301));
			numberOfReRenders += 1;
			workInProgressHook = currentHook = null;
			if (null != workInProgress.updateQueue) {
				var children = workInProgress.updateQueue;
				children.lastEffect = null;
				children.events = null;
				children.stores = null;
				null != children.memoCache && (children.memoCache.index = 0);
			}
			ReactSharedInternals.H = HooksDispatcherOnRerender;
			children = Component(props, secondArg);
		} while (didScheduleRenderPhaseUpdateDuringThisPass);
		return children;
	}
	function TransitionAwareHostComponent() {
		var dispatcher = ReactSharedInternals.H, maybeThenable = dispatcher.useState()[0];
		maybeThenable = "function" === typeof maybeThenable.then ? useThenable(maybeThenable) : maybeThenable;
		dispatcher = dispatcher.useState()[0];
		(null !== currentHook ? currentHook.memoizedState : null) !== dispatcher && (currentlyRenderingFiber.flags |= 1024);
		return maybeThenable;
	}
	function checkDidRenderIdHook() {
		var didRenderIdHook = 0 !== localIdCounter;
		localIdCounter = 0;
		return didRenderIdHook;
	}
	function bailoutHooks(current, workInProgress, lanes) {
		workInProgress.updateQueue = current.updateQueue;
		workInProgress.flags &= -2053;
		current.lanes &= ~lanes;
	}
	function resetHooksOnUnwind(workInProgress) {
		if (didScheduleRenderPhaseUpdate) {
			for (workInProgress = workInProgress.memoizedState; null !== workInProgress;) {
				var queue = workInProgress.queue;
				null !== queue && (queue.pending = null);
				workInProgress = workInProgress.next;
			}
			didScheduleRenderPhaseUpdate = !1;
		}
		renderLanes = 0;
		workInProgressHook = currentHook = currentlyRenderingFiber = null;
		didScheduleRenderPhaseUpdateDuringThisPass = !1;
		thenableIndexCounter = localIdCounter = 0;
		thenableState = null;
	}
	function mountWorkInProgressHook() {
		var hook = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = hook : workInProgressHook = workInProgressHook.next = hook;
		return workInProgressHook;
	}
	function updateWorkInProgressHook() {
		if (null === currentHook) {
			var nextCurrentHook = currentlyRenderingFiber.alternate;
			nextCurrentHook = null !== nextCurrentHook ? nextCurrentHook.memoizedState : null;
		} else nextCurrentHook = currentHook.next;
		var nextWorkInProgressHook = null === workInProgressHook ? currentlyRenderingFiber.memoizedState : workInProgressHook.next;
		if (null !== nextWorkInProgressHook) workInProgressHook = nextWorkInProgressHook, currentHook = nextCurrentHook;
		else {
			if (null === nextCurrentHook) {
				if (null === currentlyRenderingFiber.alternate) throw Error(formatProdErrorMessage(467));
				throw Error(formatProdErrorMessage(310));
			}
			currentHook = nextCurrentHook;
			nextCurrentHook = {
				memoizedState: currentHook.memoizedState,
				baseState: currentHook.baseState,
				baseQueue: currentHook.baseQueue,
				queue: currentHook.queue,
				next: null
			};
			null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = nextCurrentHook : workInProgressHook = workInProgressHook.next = nextCurrentHook;
		}
		return workInProgressHook;
	}
	function createFunctionComponentUpdateQueue() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function useThenable(thenable) {
		var index = thenableIndexCounter;
		thenableIndexCounter += 1;
		null === thenableState && (thenableState = []);
		thenable = trackUsedThenable(thenableState, thenable, index);
		index = currentlyRenderingFiber;
		null === (null === workInProgressHook ? index.memoizedState : workInProgressHook.next) && (index = index.alternate, ReactSharedInternals.H = null === index || null === index.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate);
		return thenable;
	}
	function use(usable) {
		if (null !== usable && "object" === typeof usable) {
			if ("function" === typeof usable.then) return useThenable(usable);
			if (usable.$$typeof === REACT_RECOVERABLE_TYPE) return;
			if (usable.$$typeof === REACT_CONTEXT_TYPE) return readContext(usable);
		}
		throw Error(formatProdErrorMessage(438, String(usable)));
	}
	function useMemoCache(size) {
		var memoCache = null, updateQueue = currentlyRenderingFiber.updateQueue;
		null !== updateQueue && (memoCache = updateQueue.memoCache);
		if (null == memoCache) {
			var current = currentlyRenderingFiber.alternate;
			null !== current && (current = current.updateQueue, null !== current && (current = current.memoCache, null != current && (memoCache = {
				data: current.data.map(function(array) {
					return array.slice();
				}),
				index: 0
			})));
		}
		memoCache ??= {
			data: [],
			index: 0
		};
		null === updateQueue && (updateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = updateQueue);
		updateQueue.memoCache = memoCache;
		updateQueue = memoCache.data[memoCache.index];
		if (void 0 === updateQueue) for (updateQueue = memoCache.data[memoCache.index] = Array(size), current = 0; current < size; current++) updateQueue[current] = REACT_MEMO_CACHE_SENTINEL;
		memoCache.index++;
		return updateQueue;
	}
	function basicStateReducer(state, action) {
		return "function" === typeof action ? action(state) : action;
	}
	function updateReducer(reducer) {
		return updateReducerImpl(updateWorkInProgressHook(), currentHook, reducer);
	}
	function updateReducerImpl(hook, current, reducer) {
		var queue = hook.queue;
		if (null === queue) throw Error(formatProdErrorMessage(311));
		queue.lastRenderedReducer = reducer;
		var baseQueue = hook.baseQueue, pendingQueue = queue.pending;
		if (null !== pendingQueue) {
			if (null !== baseQueue) {
				var baseFirst = baseQueue.next;
				baseQueue.next = pendingQueue.next;
				pendingQueue.next = baseFirst;
			}
			current.baseQueue = baseQueue = pendingQueue;
			queue.pending = null;
		}
		pendingQueue = hook.baseState;
		if (null === baseQueue) hook.memoizedState = pendingQueue;
		else {
			current = baseQueue.next;
			var newBaseQueueFirst = baseFirst = null, newBaseQueueLast = null, update = current, didReadFromEntangledAsyncAction$64 = !1;
			do {
				var updateLane = update.lane & -536870913;
				if (updateLane !== update.lane ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
					var revertLane = update.revertLane;
					if (0 === revertLane) null !== newBaseQueueLast && (newBaseQueueLast = newBaseQueueLast.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: update.action,
						hasEagerState: update.hasEagerState,
						eagerState: update.eagerState,
						next: null
					}), updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = !0);
					else if ((renderLanes & revertLane) === revertLane) {
						update = update.next;
						revertLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = !0);
						continue;
					} else updateLane = {
						lane: 0,
						revertLane: update.revertLane,
						gesture: null,
						action: update.action,
						hasEagerState: update.hasEagerState,
						eagerState: update.eagerState,
						next: null
					}, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = updateLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = updateLane, currentlyRenderingFiber.lanes |= revertLane, workInProgressRootSkippedLanes |= revertLane;
					updateLane = update.action;
					shouldDoubleInvokeUserFnsInHooksDEV && reducer(pendingQueue, updateLane);
					pendingQueue = update.hasEagerState ? update.eagerState : reducer(pendingQueue, updateLane);
				} else revertLane = {
					lane: updateLane,
					revertLane: update.revertLane,
					gesture: update.gesture,
					action: update.action,
					hasEagerState: update.hasEagerState,
					eagerState: update.eagerState,
					next: null
				}, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = revertLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = revertLane, currentlyRenderingFiber.lanes |= updateLane, workInProgressRootSkippedLanes |= updateLane;
				update = update.next;
			} while (null !== update && update !== current);
			null === newBaseQueueLast ? baseFirst = pendingQueue : newBaseQueueLast.next = newBaseQueueFirst;
			if (!objectIs(pendingQueue, hook.memoizedState) && (didReceiveUpdate = !0, didReadFromEntangledAsyncAction$64 && (reducer = currentEntangledActionThenable, null !== reducer))) throw reducer;
			hook.memoizedState = pendingQueue;
			hook.baseState = baseFirst;
			hook.baseQueue = newBaseQueueLast;
			queue.lastRenderedState = pendingQueue;
		}
		null === baseQueue && (queue.lanes = 0);
		return [hook.memoizedState, queue.dispatch];
	}
	function rerenderReducer(reducer) {
		var hook = updateWorkInProgressHook(), queue = hook.queue;
		if (null === queue) throw Error(formatProdErrorMessage(311));
		queue.lastRenderedReducer = reducer;
		var dispatch = queue.dispatch, lastRenderPhaseUpdate = queue.pending, newState = hook.memoizedState;
		if (null !== lastRenderPhaseUpdate) {
			queue.pending = null;
			var update = lastRenderPhaseUpdate = lastRenderPhaseUpdate.next;
			do
				newState = reducer(newState, update.action), update = update.next;
			while (update !== lastRenderPhaseUpdate);
			objectIs(newState, hook.memoizedState) || (didReceiveUpdate = !0);
			hook.memoizedState = newState;
			null === hook.baseQueue && (hook.baseState = newState);
			queue.lastRenderedState = newState;
		}
		return [newState, dispatch];
	}
	function updateSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
		var fiber = currentlyRenderingFiber, hook = updateWorkInProgressHook(), isHydrating$jscomp$0 = isHydrating;
		if (isHydrating$jscomp$0) {
			if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
			getServerSnapshot = getServerSnapshot();
		} else getServerSnapshot = getSnapshot();
		var snapshotChanged = !objectIs((currentHook || hook).memoizedState, getServerSnapshot);
		snapshotChanged && (hook.memoizedState = getServerSnapshot, didReceiveUpdate = !0);
		hook = hook.queue;
		updateEffect(subscribeToStore.bind(null, fiber, hook, subscribe), [subscribe]);
		subscribe = hook.getSnapshot !== getSnapshot || snapshotChanged || null !== workInProgressHook && 0 !== (workInProgressHook.memoizedState.tag & 1);
		pushSimpleEffect(subscribe ? 9 : 8, { destroy: void 0 }, updateStoreInstance.bind(null, fiber, hook, getServerSnapshot, getSnapshot), null);
		if (subscribe) {
			fiber.flags |= 2048;
			if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
			isHydrating$jscomp$0 || 0 !== (renderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
		}
		return getServerSnapshot;
	}
	function pushStoreConsistencyCheck(fiber, getSnapshot, renderedSnapshot) {
		fiber.flags |= 16384;
		fiber = {
			getSnapshot,
			value: renderedSnapshot
		};
		getSnapshot = currentlyRenderingFiber.updateQueue;
		null === getSnapshot ? (getSnapshot = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = getSnapshot, getSnapshot.stores = [fiber]) : (renderedSnapshot = getSnapshot.stores, null === renderedSnapshot ? getSnapshot.stores = [fiber] : renderedSnapshot.push(fiber));
	}
	function updateStoreInstance(fiber, inst, nextSnapshot, getSnapshot) {
		inst.value = nextSnapshot;
		inst.getSnapshot = getSnapshot;
		checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
	}
	function subscribeToStore(fiber, inst, subscribe) {
		return subscribe(function() {
			checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
		});
	}
	function checkIfSnapshotChanged(inst) {
		var latestGetSnapshot = inst.getSnapshot;
		inst = inst.value;
		try {
			var nextValue = latestGetSnapshot();
			return !objectIs(inst, nextValue);
		} catch (error) {
			return !0;
		}
	}
	function forceStoreRerender(fiber) {
		var root = enqueueConcurrentRenderForLane(fiber, 2);
		null !== root && scheduleUpdateOnFiber(root, fiber, 2);
	}
	function mountStateImpl(initialState) {
		var hook = mountWorkInProgressHook();
		if ("function" === typeof initialState) {
			var initialStateInitializer = initialState;
			initialState = initialStateInitializer();
			if (shouldDoubleInvokeUserFnsInHooksDEV) {
				setIsStrictModeForDevtools(!0);
				try {
					initialStateInitializer();
				} finally {
					setIsStrictModeForDevtools(!1);
				}
			}
		}
		hook.memoizedState = hook.baseState = initialState;
		hook.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: basicStateReducer,
			lastRenderedState: initialState
		};
		return hook;
	}
	function updateOptimisticImpl(hook, current, passthrough, reducer) {
		hook.baseState = passthrough;
		return updateReducerImpl(hook, currentHook, "function" === typeof reducer ? reducer : basicStateReducer);
	}
	function dispatchActionState(fiber, actionQueue, setPendingState, setState, payload) {
		if (isRenderPhaseUpdate(fiber)) throw Error(formatProdErrorMessage(485));
		fiber = actionQueue.action;
		if (null !== fiber) {
			var actionNode = {
				payload,
				action: fiber,
				next: null,
				isTransition: !0,
				status: "pending",
				value: null,
				reason: null,
				listeners: [],
				then: function(listener) {
					actionNode.listeners.push(listener);
				}
			};
			null !== ReactSharedInternals.T ? setPendingState(!0) : actionNode.isTransition = !1;
			setState(actionNode);
			setPendingState = actionQueue.pending;
			null === setPendingState ? (actionNode.next = actionQueue.pending = actionNode, runActionStateAction(actionQueue, actionNode)) : (actionNode.next = setPendingState.next, actionQueue.pending = setPendingState.next = actionNode);
		}
	}
	function runActionStateAction(actionQueue, node) {
		var action = node.action, payload = node.payload, prevState = actionQueue.state;
		if (node.isTransition) {
			var prevTransition = ReactSharedInternals.T, currentTransition = {};
			currentTransition.types = null !== prevTransition ? prevTransition.types : null;
			ReactSharedInternals.T = currentTransition;
			try {
				var returnValue = action(prevState, payload), onStartTransitionFinish = ReactSharedInternals.S;
				null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
				handleActionReturnValue(actionQueue, node, returnValue);
			} catch (error) {
				onActionError(actionQueue, node, error);
			} finally {
				null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
			}
		} else try {
			prevTransition = action(prevState, payload), handleActionReturnValue(actionQueue, node, prevTransition);
		} catch (error$70) {
			onActionError(actionQueue, node, error$70);
		}
	}
	function handleActionReturnValue(actionQueue, node, returnValue) {
		null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then ? returnValue.then(function(nextState) {
			onActionSuccess(actionQueue, node, nextState);
		}, function(error) {
			return onActionError(actionQueue, node, error);
		}) : onActionSuccess(actionQueue, node, returnValue);
	}
	function onActionSuccess(actionQueue, actionNode, nextState) {
		actionNode.status = "fulfilled";
		actionNode.value = nextState;
		notifyActionListeners(actionNode);
		actionQueue.state = nextState;
		actionNode = actionQueue.pending;
		null !== actionNode && (nextState = actionNode.next, nextState === actionNode ? actionQueue.pending = null : (nextState = nextState.next, actionNode.next = nextState, runActionStateAction(actionQueue, nextState)));
	}
	function onActionError(actionQueue, actionNode, error) {
		var last = actionQueue.pending;
		actionQueue.pending = null;
		if (null !== last) {
			last = last.next;
			do
				actionNode.status = "rejected", actionNode.reason = error, notifyActionListeners(actionNode), actionNode = actionNode.next;
			while (actionNode !== last);
		}
		actionQueue.action = null;
	}
	function notifyActionListeners(actionNode) {
		actionNode = actionNode.listeners;
		for (var i = 0; i < actionNode.length; i++) (0, actionNode[i])();
	}
	function actionStateReducer(oldState, newState) {
		return newState;
	}
	function mountActionState(action, initialStateProp) {
		if (isHydrating) {
			var ssrFormState = workInProgressRoot.formState;
			if (null !== ssrFormState) {
				a: {
					var JSCompiler_inline_result = currentlyRenderingFiber;
					if (isHydrating) {
						if (nextHydratableInstance) {
							b: {
								var JSCompiler_inline_result$jscomp$0 = nextHydratableInstance;
								for (var inRootOrSingleton = rootOrSingletonContext; 8 !== JSCompiler_inline_result$jscomp$0.nodeType;) {
									if (!inRootOrSingleton) {
										JSCompiler_inline_result$jscomp$0 = null;
										break b;
									}
									JSCompiler_inline_result$jscomp$0 = getNextHydratable(JSCompiler_inline_result$jscomp$0.nextSibling);
									if (null === JSCompiler_inline_result$jscomp$0) {
										JSCompiler_inline_result$jscomp$0 = null;
										break b;
									}
								}
								inRootOrSingleton = JSCompiler_inline_result$jscomp$0.data;
								JSCompiler_inline_result$jscomp$0 = "F!" === inRootOrSingleton || "F" === inRootOrSingleton ? JSCompiler_inline_result$jscomp$0 : null;
							}
							if (JSCompiler_inline_result$jscomp$0) {
								nextHydratableInstance = getNextHydratable(JSCompiler_inline_result$jscomp$0.nextSibling);
								JSCompiler_inline_result = "F!" === JSCompiler_inline_result$jscomp$0.data;
								break a;
							}
						}
						throwOnHydrationMismatch(JSCompiler_inline_result);
					}
					JSCompiler_inline_result = !1;
				}
				JSCompiler_inline_result && (initialStateProp = ssrFormState[0]);
			}
		}
		ssrFormState = mountWorkInProgressHook();
		ssrFormState.memoizedState = ssrFormState.baseState = initialStateProp;
		JSCompiler_inline_result = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: actionStateReducer,
			lastRenderedState: initialStateProp
		};
		ssrFormState.queue = JSCompiler_inline_result;
		ssrFormState = dispatchSetState.bind(null, currentlyRenderingFiber, JSCompiler_inline_result);
		JSCompiler_inline_result.dispatch = ssrFormState;
		JSCompiler_inline_result = mountStateImpl(!1);
		inRootOrSingleton = dispatchOptimisticSetState.bind(null, currentlyRenderingFiber, !1, JSCompiler_inline_result.queue);
		JSCompiler_inline_result = mountWorkInProgressHook();
		JSCompiler_inline_result$jscomp$0 = {
			state: initialStateProp,
			dispatch: null,
			action,
			pending: null
		};
		JSCompiler_inline_result.queue = JSCompiler_inline_result$jscomp$0;
		ssrFormState = dispatchActionState.bind(null, currentlyRenderingFiber, JSCompiler_inline_result$jscomp$0, inRootOrSingleton, ssrFormState);
		JSCompiler_inline_result$jscomp$0.dispatch = ssrFormState;
		JSCompiler_inline_result.memoizedState = action;
		return [
			initialStateProp,
			ssrFormState,
			!1
		];
	}
	function updateActionState(action) {
		return updateActionStateImpl(updateWorkInProgressHook(), currentHook, action);
	}
	function updateActionStateImpl(stateHook, currentStateHook, action) {
		currentStateHook = updateReducerImpl(stateHook, currentStateHook, actionStateReducer)[0];
		stateHook = updateReducer(basicStateReducer)[0];
		if ("object" === typeof currentStateHook && null !== currentStateHook && "function" === typeof currentStateHook.then) try {
			var state = useThenable(currentStateHook);
		} catch (x) {
			if (x === SuspenseException) throw SuspenseActionException;
			throw x;
		}
		else state = currentStateHook;
		currentStateHook = updateWorkInProgressHook();
		var actionQueue = currentStateHook.queue, dispatch = actionQueue.dispatch;
		action !== currentStateHook.memoizedState && (currentlyRenderingFiber.flags |= 2048, pushSimpleEffect(9, { destroy: void 0 }, actionStateActionEffect.bind(null, actionQueue, action), null));
		return [
			state,
			dispatch,
			stateHook
		];
	}
	function actionStateActionEffect(actionQueue, action) {
		actionQueue.action = action;
	}
	function rerenderActionState(action) {
		var stateHook = updateWorkInProgressHook(), currentStateHook = currentHook;
		if (null !== currentStateHook) return updateActionStateImpl(stateHook, currentStateHook, action);
		updateWorkInProgressHook();
		stateHook = stateHook.memoizedState;
		currentStateHook = updateWorkInProgressHook();
		var dispatch = currentStateHook.queue.dispatch;
		currentStateHook.memoizedState = action;
		return [
			stateHook,
			dispatch,
			!1
		];
	}
	function pushSimpleEffect(tag, inst, create, deps) {
		tag = {
			tag,
			create,
			deps,
			inst,
			next: null
		};
		inst = currentlyRenderingFiber.updateQueue;
		null === inst && (inst = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = inst);
		create = inst.lastEffect;
		null === create ? inst.lastEffect = tag.next = tag : (deps = create.next, create.next = tag, tag.next = deps, inst.lastEffect = tag);
		return tag;
	}
	function updateRef() {
		return updateWorkInProgressHook().memoizedState;
	}
	function mountEffectImpl(fiberFlags, hookFlags, create, deps) {
		var hook = mountWorkInProgressHook();
		currentlyRenderingFiber.flags |= fiberFlags;
		hook.memoizedState = pushSimpleEffect(1 | hookFlags, { destroy: void 0 }, create, void 0 === deps ? null : deps);
	}
	function updateEffectImpl(fiberFlags, hookFlags, create, deps) {
		var hook = updateWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		var inst = hook.memoizedState.inst;
		null !== currentHook && null !== deps && areHookInputsEqual(deps, currentHook.memoizedState.deps) ? hook.memoizedState = pushSimpleEffect(hookFlags, inst, create, deps) : (currentlyRenderingFiber.flags |= fiberFlags, hook.memoizedState = pushSimpleEffect(1 | hookFlags, inst, create, deps));
	}
	function mountEffect(create, deps) {
		mountEffectImpl(8390656, 8, create, deps);
	}
	function updateEffect(create, deps) {
		updateEffectImpl(2048, 8, create, deps);
	}
	function useEffectEventImpl(payload) {
		currentlyRenderingFiber.flags |= 4;
		var componentUpdateQueue = currentlyRenderingFiber.updateQueue;
		if (null === componentUpdateQueue) componentUpdateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = componentUpdateQueue, componentUpdateQueue.events = [payload];
		else {
			var events = componentUpdateQueue.events;
			null === events ? componentUpdateQueue.events = [payload] : events.push(payload);
		}
	}
	function updateEvent(callback) {
		var ref = updateWorkInProgressHook().memoizedState;
		useEffectEventImpl({
			ref,
			nextImpl: callback
		});
		return function() {
			if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
			return ref.impl.apply(void 0, arguments);
		};
	}
	function updateInsertionEffect(create, deps) {
		return updateEffectImpl(4, 2, create, deps);
	}
	function updateLayoutEffect(create, deps) {
		return updateEffectImpl(4, 4, create, deps);
	}
	function imperativeHandleEffect(create, ref) {
		if ("function" === typeof ref) {
			create = create();
			var refCleanup = ref(create);
			return function() {
				"function" === typeof refCleanup ? refCleanup() : ref(null);
			};
		}
		if (null !== ref && void 0 !== ref) return create = create(), ref.current = create, function() {
			ref.current = null;
		};
	}
	function updateImperativeHandle(ref, create, deps) {
		deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
		updateEffectImpl(4, 4, imperativeHandleEffect.bind(null, create, ref), deps);
	}
	function mountDebugValue() {}
	function updateCallback(callback, deps) {
		var hook = updateWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		var prevState = hook.memoizedState;
		if (null !== deps && areHookInputsEqual(deps, prevState[1])) return prevState[0];
		hook.memoizedState = [callback, deps];
		return callback;
	}
	function updateMemo(nextCreate, deps) {
		var hook = updateWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		var prevState = hook.memoizedState;
		if (null !== deps && areHookInputsEqual(deps, prevState[1])) return prevState[0];
		prevState = nextCreate();
		if (shouldDoubleInvokeUserFnsInHooksDEV) {
			setIsStrictModeForDevtools(!0);
			try {
				nextCreate();
			} finally {
				setIsStrictModeForDevtools(!1);
			}
		}
		hook.memoizedState = [prevState, deps];
		return prevState;
	}
	function mountDeferredValueImpl(hook, value, initialValue) {
		if (void 0 === initialValue || 0 !== (renderLanes & 0x40000000) && 0 === (workInProgressRootRenderLanes & 261930)) return hook.memoizedState = value;
		hook.memoizedState = initialValue;
		hook = requestDeferredLane();
		currentlyRenderingFiber.lanes |= hook;
		workInProgressRootSkippedLanes |= hook;
		return initialValue;
	}
	function updateDeferredValueImpl(hook, prevValue, value, initialValue) {
		if (objectIs(value, prevValue)) return value;
		if (null !== currentTreeHiddenStackCursor.current) return hook = mountDeferredValueImpl(hook, value, initialValue), objectIs(hook, prevValue) || (didReceiveUpdate = !0), hook;
		if (0 === (renderLanes & 106) || 0 !== (renderLanes & 0x40000000) && 0 === (workInProgressRootRenderLanes & 261930)) return didReceiveUpdate = !0, hook.memoizedState = value;
		hook = requestDeferredLane();
		currentlyRenderingFiber.lanes |= hook;
		workInProgressRootSkippedLanes |= hook;
		return prevValue;
	}
	function startTransition(fiber, queue, pendingState, finishedState, callback) {
		var previousPriority = ReactDOMSharedInternals.p;
		ReactDOMSharedInternals.p = 0 !== previousPriority && 8 > previousPriority ? previousPriority : 8;
		var prevTransition = ReactSharedInternals.T, currentTransition = {};
		currentTransition.types = null !== prevTransition ? prevTransition.types : null;
		ReactSharedInternals.T = currentTransition;
		dispatchOptimisticSetState(fiber, !1, queue, pendingState);
		try {
			var returnValue = callback(), onStartTransitionFinish = ReactSharedInternals.S;
			null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
			if (null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then) dispatchSetStateInternal(fiber, queue, chainThenableValue(returnValue, finishedState), requestUpdateLane(fiber));
			else dispatchSetStateInternal(fiber, queue, finishedState, requestUpdateLane(fiber));
		} catch (error) {
			dispatchSetStateInternal(fiber, queue, {
				then: function() {},
				status: "rejected",
				reason: error
			}, requestUpdateLane());
		} finally {
			ReactDOMSharedInternals.p = previousPriority, null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
		}
	}
	function noop() {}
	function startHostTransition(formFiber, pendingState, action, formData) {
		if (5 !== formFiber.tag) throw Error(formatProdErrorMessage(476));
		startTransition(formFiber, ensureFormComponentIsStateful(formFiber).queue, pendingState, sharedNotPendingObject, null === action ? noop : function() {
			requestFormReset$1(formFiber);
			return action(formData);
		});
	}
	function ensureFormComponentIsStateful(formFiber) {
		var existingStateHook = formFiber.memoizedState;
		if (null !== existingStateHook) return existingStateHook;
		existingStateHook = {
			memoizedState: sharedNotPendingObject,
			baseState: sharedNotPendingObject,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: basicStateReducer,
				lastRenderedState: sharedNotPendingObject
			},
			next: null
		};
		var initialResetState = {};
		existingStateHook.next = {
			memoizedState: initialResetState,
			baseState: initialResetState,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: basicStateReducer,
				lastRenderedState: initialResetState
			},
			next: null
		};
		formFiber.memoizedState = existingStateHook;
		formFiber = formFiber.alternate;
		null !== formFiber && (formFiber.memoizedState = existingStateHook);
		return existingStateHook;
	}
	function requestFormReset$1(formFiber) {
		var stateHook = ensureFormComponentIsStateful(formFiber);
		null === stateHook.next && (stateHook = formFiber.alternate.memoizedState);
		dispatchSetStateInternal(formFiber, stateHook.next.queue, {}, requestUpdateLane());
	}
	function useHostTransitionStatus() {
		return readContext(HostTransitionContext);
	}
	function updateId() {
		return updateWorkInProgressHook().memoizedState;
	}
	function updateRefresh() {
		return updateWorkInProgressHook().memoizedState;
	}
	function refreshCache(fiber) {
		for (var provider = fiber.return; null !== provider;) {
			switch (provider.tag) {
				case 24:
				case 3:
					var lane = requestUpdateLane();
					fiber = createUpdate(lane);
					var root$73 = enqueueUpdate(provider, fiber, lane);
					null !== root$73 && (scheduleUpdateOnFiber(root$73, provider, lane), entangleTransitions(root$73, provider, lane));
					provider = { cache: createCache() };
					fiber.payload = provider;
					return;
			}
			provider = provider.return;
		}
	}
	function dispatchReducerAction(fiber, queue, action) {
		var lane = requestUpdateLane();
		action = {
			lane,
			revertLane: 0,
			gesture: null,
			action,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		isRenderPhaseUpdate(fiber) ? enqueueRenderPhaseUpdate(queue, action) : (action = enqueueConcurrentHookUpdate(fiber, queue, action, lane), null !== action && (scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane)));
	}
	function dispatchSetState(fiber, queue, action) {
		dispatchSetStateInternal(fiber, queue, action, requestUpdateLane());
	}
	function dispatchSetStateInternal(fiber, queue, action, lane) {
		var update = {
			lane,
			revertLane: 0,
			gesture: null,
			action,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (isRenderPhaseUpdate(fiber)) enqueueRenderPhaseUpdate(queue, update);
		else {
			var alternate = fiber.alternate;
			if (0 === fiber.lanes && (null === alternate || 0 === alternate.lanes) && (alternate = queue.lastRenderedReducer, null !== alternate)) try {
				var currentState = queue.lastRenderedState, eagerState = alternate(currentState, action);
				update.hasEagerState = !0;
				update.eagerState = eagerState;
				if (objectIs(eagerState, currentState)) return enqueueUpdate$1(fiber, queue, update, 0), null === workInProgressRoot && finishQueueingConcurrentUpdates(), !1;
			} catch (error) {}
			action = enqueueConcurrentHookUpdate(fiber, queue, update, lane);
			if (null !== action) return scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane), !0;
		}
		return !1;
	}
	function dispatchOptimisticSetState(fiber, throwIfDuringRender, queue, action) {
		action = {
			lane: 2,
			revertLane: requestTransitionLane(),
			gesture: null,
			action,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (isRenderPhaseUpdate(fiber)) {
			if (throwIfDuringRender) throw Error(formatProdErrorMessage(479));
		} else throwIfDuringRender = enqueueConcurrentHookUpdate(fiber, queue, action, 2), null !== throwIfDuringRender && scheduleUpdateOnFiber(throwIfDuringRender, fiber, 2);
	}
	function isRenderPhaseUpdate(fiber) {
		var alternate = fiber.alternate;
		return fiber === currentlyRenderingFiber || null !== alternate && alternate === currentlyRenderingFiber;
	}
	function enqueueRenderPhaseUpdate(queue, update) {
		didScheduleRenderPhaseUpdateDuringThisPass = didScheduleRenderPhaseUpdate = !0;
		var pending = queue.pending;
		null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
		queue.pending = update;
	}
	function entangleTransitionUpdate(root, queue, lane) {
		if (0 !== (lane & 4194048)) {
			var queueLanes = queue.lanes;
			queueLanes &= root.pendingLanes;
			lane |= queueLanes;
			queue.lanes = lane;
			markRootEntangled(root, lane);
		}
	}
	var ContextOnlyDispatcher = {
		readContext,
		use,
		useCallback: throwInvalidHookError,
		useContext: throwInvalidHookError,
		useEffect: throwInvalidHookError,
		useImperativeHandle: throwInvalidHookError,
		useLayoutEffect: throwInvalidHookError,
		useInsertionEffect: throwInvalidHookError,
		useMemo: throwInvalidHookError,
		useReducer: throwInvalidHookError,
		useRef: throwInvalidHookError,
		useState: throwInvalidHookError,
		useDebugValue: throwInvalidHookError,
		useDeferredValue: throwInvalidHookError,
		useTransition: throwInvalidHookError,
		useSyncExternalStore: throwInvalidHookError,
		useId: throwInvalidHookError,
		useHostTransitionStatus: throwInvalidHookError,
		useFormState: throwInvalidHookError,
		useActionState: throwInvalidHookError,
		useOptimistic: throwInvalidHookError,
		useMemoCache: throwInvalidHookError,
		useCacheRefresh: throwInvalidHookError,
		useEffectEvent: throwInvalidHookError
	}, HooksDispatcherOnMount = {
		readContext,
		use,
		useCallback: function(callback, deps) {
			mountWorkInProgressHook().memoizedState = [callback, void 0 === deps ? null : deps];
			return callback;
		},
		useContext: readContext,
		useEffect: mountEffect,
		useImperativeHandle: function(ref, create, deps) {
			deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
			mountEffectImpl(4194308, 4, imperativeHandleEffect.bind(null, create, ref), deps);
		},
		useLayoutEffect: function(create, deps) {
			return mountEffectImpl(4194308, 4, create, deps);
		},
		useInsertionEffect: function(create, deps) {
			mountEffectImpl(4, 2, create, deps);
		},
		useMemo: function(nextCreate, deps) {
			var hook = mountWorkInProgressHook();
			deps = void 0 === deps ? null : deps;
			var nextValue = nextCreate();
			if (shouldDoubleInvokeUserFnsInHooksDEV) {
				setIsStrictModeForDevtools(!0);
				try {
					nextCreate();
				} finally {
					setIsStrictModeForDevtools(!1);
				}
			}
			hook.memoizedState = [nextValue, deps];
			return nextValue;
		},
		useReducer: function(reducer, initialArg, init) {
			var hook = mountWorkInProgressHook();
			if (void 0 !== init) {
				var initialState = init(initialArg);
				if (shouldDoubleInvokeUserFnsInHooksDEV) {
					setIsStrictModeForDevtools(!0);
					try {
						init(initialArg);
					} finally {
						setIsStrictModeForDevtools(!1);
					}
				}
			} else initialState = initialArg;
			hook.memoizedState = hook.baseState = initialState;
			reducer = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: reducer,
				lastRenderedState: initialState
			};
			hook.queue = reducer;
			reducer = reducer.dispatch = dispatchReducerAction.bind(null, currentlyRenderingFiber, reducer);
			return [hook.memoizedState, reducer];
		},
		useRef: function(initialValue) {
			var hook = mountWorkInProgressHook();
			initialValue = { current: initialValue };
			return hook.memoizedState = initialValue;
		},
		useState: function(initialState) {
			initialState = mountStateImpl(initialState);
			var queue = initialState.queue, dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
			queue.dispatch = dispatch;
			return [initialState.memoizedState, dispatch];
		},
		useDebugValue: mountDebugValue,
		useDeferredValue: function(value, initialValue) {
			return mountDeferredValueImpl(mountWorkInProgressHook(), value, initialValue);
		},
		useTransition: function() {
			var stateHook = mountStateImpl(!1);
			stateHook = startTransition.bind(null, currentlyRenderingFiber, stateHook.queue, !0, !1);
			mountWorkInProgressHook().memoizedState = stateHook;
			return [!1, stateHook];
		},
		useSyncExternalStore: function(subscribe, getSnapshot, getServerSnapshot) {
			var fiber = currentlyRenderingFiber, hook = mountWorkInProgressHook();
			if (isHydrating) {
				if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
				getServerSnapshot = getServerSnapshot();
			} else {
				getServerSnapshot = getSnapshot();
				if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
				0 !== (workInProgressRootRenderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
			}
			hook.memoizedState = getServerSnapshot;
			var inst = {
				value: getServerSnapshot,
				getSnapshot
			};
			hook.queue = inst;
			mountEffect(subscribeToStore.bind(null, fiber, inst, subscribe), [subscribe]);
			fiber.flags |= 2048;
			pushSimpleEffect(9, { destroy: void 0 }, updateStoreInstance.bind(null, fiber, inst, getServerSnapshot, getSnapshot), null);
			return getServerSnapshot;
		},
		useId: function() {
			var hook = mountWorkInProgressHook(), identifierPrefix = workInProgressRoot.identifierPrefix;
			if (isHydrating) {
				var JSCompiler_inline_result = treeContextOverflow;
				var idWithLeadingBit = treeContextId;
				JSCompiler_inline_result = (idWithLeadingBit & ~(1 << 32 - clz32(idWithLeadingBit) - 1)).toString(32) + JSCompiler_inline_result;
				identifierPrefix = "_" + identifierPrefix + "R_" + JSCompiler_inline_result;
				JSCompiler_inline_result = localIdCounter++;
				0 < JSCompiler_inline_result && (identifierPrefix += "H" + JSCompiler_inline_result.toString(32));
				identifierPrefix += "_";
			} else JSCompiler_inline_result = globalClientIdCounter++, identifierPrefix = "_" + identifierPrefix + "r_" + JSCompiler_inline_result.toString(32) + "_";
			return hook.memoizedState = identifierPrefix;
		},
		useHostTransitionStatus,
		useFormState: mountActionState,
		useActionState: mountActionState,
		useOptimistic: function(passthrough) {
			var hook = mountWorkInProgressHook();
			hook.memoizedState = hook.baseState = passthrough;
			var queue = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			hook.queue = queue;
			hook = dispatchOptimisticSetState.bind(null, currentlyRenderingFiber, !0, queue);
			queue.dispatch = hook;
			return [passthrough, hook];
		},
		useMemoCache,
		useCacheRefresh: function() {
			return mountWorkInProgressHook().memoizedState = refreshCache.bind(null, currentlyRenderingFiber);
		},
		useEffectEvent: function(callback) {
			var hook = mountWorkInProgressHook(), ref = { impl: callback };
			hook.memoizedState = ref;
			return function() {
				if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
				return ref.impl.apply(void 0, arguments);
			};
		}
	}, HooksDispatcherOnUpdate = {
		readContext,
		use,
		useCallback: updateCallback,
		useContext: readContext,
		useEffect: updateEffect,
		useImperativeHandle: updateImperativeHandle,
		useInsertionEffect: updateInsertionEffect,
		useLayoutEffect: updateLayoutEffect,
		useMemo: updateMemo,
		useReducer: updateReducer,
		useRef: updateRef,
		useState: function() {
			return updateReducer(basicStateReducer);
		},
		useDebugValue: mountDebugValue,
		useDeferredValue: function(value, initialValue) {
			return updateDeferredValueImpl(updateWorkInProgressHook(), currentHook.memoizedState, value, initialValue);
		},
		useTransition: function() {
			var booleanOrThenable = updateReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
			return ["boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable), start];
		},
		useSyncExternalStore: updateSyncExternalStore,
		useId: updateId,
		useHostTransitionStatus,
		useFormState: updateActionState,
		useActionState: updateActionState,
		useOptimistic: function(passthrough, reducer) {
			return updateOptimisticImpl(updateWorkInProgressHook(), currentHook, passthrough, reducer);
		},
		useMemoCache,
		useCacheRefresh: updateRefresh,
		useEffectEvent: updateEvent
	}, HooksDispatcherOnRerender = {
		readContext,
		use,
		useCallback: updateCallback,
		useContext: readContext,
		useEffect: updateEffect,
		useImperativeHandle: updateImperativeHandle,
		useInsertionEffect: updateInsertionEffect,
		useLayoutEffect: updateLayoutEffect,
		useMemo: updateMemo,
		useReducer: rerenderReducer,
		useRef: updateRef,
		useState: function() {
			return rerenderReducer(basicStateReducer);
		},
		useDebugValue: mountDebugValue,
		useDeferredValue: function(value, initialValue) {
			var hook = updateWorkInProgressHook();
			return null === currentHook ? mountDeferredValueImpl(hook, value, initialValue) : updateDeferredValueImpl(hook, currentHook.memoizedState, value, initialValue);
		},
		useTransition: function() {
			var booleanOrThenable = rerenderReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
			return ["boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable), start];
		},
		useSyncExternalStore: updateSyncExternalStore,
		useId: updateId,
		useHostTransitionStatus,
		useFormState: rerenderActionState,
		useActionState: rerenderActionState,
		useOptimistic: function(passthrough, reducer) {
			var hook = updateWorkInProgressHook();
			if (null !== currentHook) return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
			hook.baseState = passthrough;
			return [passthrough, hook.queue.dispatch];
		},
		useMemoCache,
		useCacheRefresh: updateRefresh,
		useEffectEvent: updateEvent
	};
	function applyDerivedStateFromProps(workInProgress, ctor, getDerivedStateFromProps, nextProps) {
		ctor = workInProgress.memoizedState;
		getDerivedStateFromProps = getDerivedStateFromProps(nextProps, ctor);
		getDerivedStateFromProps = null === getDerivedStateFromProps || void 0 === getDerivedStateFromProps ? ctor : assign({}, ctor, getDerivedStateFromProps);
		workInProgress.memoizedState = getDerivedStateFromProps;
		0 === workInProgress.lanes && (workInProgress.updateQueue.baseState = getDerivedStateFromProps);
	}
	var classComponentUpdater = {
		enqueueSetState: function(inst, payload, callback) {
			inst = inst._reactInternals;
			var lane = requestUpdateLane(), update = createUpdate(lane);
			update.payload = payload;
			void 0 !== callback && null !== callback && (update.callback = callback);
			payload = enqueueUpdate(inst, update, lane);
			null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
		},
		enqueueReplaceState: function(inst, payload, callback) {
			inst = inst._reactInternals;
			var lane = requestUpdateLane(), update = createUpdate(lane);
			update.tag = 1;
			update.payload = payload;
			void 0 !== callback && null !== callback && (update.callback = callback);
			payload = enqueueUpdate(inst, update, lane);
			null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
		},
		enqueueForceUpdate: function(inst, callback) {
			inst = inst._reactInternals;
			var lane = requestUpdateLane(), update = createUpdate(lane);
			update.tag = 2;
			void 0 !== callback && null !== callback && (update.callback = callback);
			callback = enqueueUpdate(inst, update, lane);
			null !== callback && (scheduleUpdateOnFiber(callback, inst, lane), entangleTransitions(callback, inst, lane));
		}
	};
	function checkShouldComponentUpdate(workInProgress, ctor, oldProps, newProps, oldState, newState, nextContext) {
		workInProgress = workInProgress.stateNode;
		return "function" === typeof workInProgress.shouldComponentUpdate ? workInProgress.shouldComponentUpdate(newProps, newState, nextContext) : ctor.prototype && ctor.prototype.isPureReactComponent ? !shallowEqual(oldProps, newProps) || !shallowEqual(oldState, newState) : !0;
	}
	function callComponentWillReceiveProps(workInProgress, instance, newProps, nextContext) {
		workInProgress = instance.state;
		"function" === typeof instance.componentWillReceiveProps && instance.componentWillReceiveProps(newProps, nextContext);
		"function" === typeof instance.UNSAFE_componentWillReceiveProps && instance.UNSAFE_componentWillReceiveProps(newProps, nextContext);
		instance.state !== workInProgress && classComponentUpdater.enqueueReplaceState(instance, instance.state, null);
	}
	function resolveClassComponentProps(Component, baseProps) {
		var newProps = baseProps;
		if ("ref" in baseProps) {
			newProps = {};
			for (var propName in baseProps) "ref" !== propName && (newProps[propName] = baseProps[propName]);
		}
		if (Component = Component.defaultProps) {
			newProps === baseProps && (newProps = assign({}, newProps));
			for (var propName$77 in Component) void 0 === newProps[propName$77] && (newProps[propName$77] = Component[propName$77]);
		}
		return newProps;
	}
	function defaultOnUncaughtError(error) {
		reportGlobalError(error);
	}
	function defaultOnCaughtError(error) {
		console.error(error);
	}
	function defaultOnRecoverableError(error) {
		reportGlobalError(error);
	}
	function logUncaughtError(root, errorInfo) {
		try {
			(0, root.onUncaughtError)(errorInfo.value, { componentStack: errorInfo.stack });
		} catch (e$78) {
			setTimeout(function() {
				throw e$78;
			});
		}
	}
	function logCaughtError(root, boundary, errorInfo) {
		try {
			(0, root.onCaughtError)(errorInfo.value, {
				componentStack: errorInfo.stack,
				errorBoundary: 1 === boundary.tag ? boundary.stateNode : null
			});
		} catch (e$79) {
			setTimeout(function() {
				throw e$79;
			});
		}
	}
	function createRootErrorUpdate(root, errorInfo, lane) {
		lane = createUpdate(lane);
		lane.tag = 3;
		lane.payload = { element: null };
		lane.callback = function() {
			logUncaughtError(root, errorInfo);
		};
		return lane;
	}
	function createClassErrorUpdate(lane) {
		lane = createUpdate(lane);
		lane.tag = 3;
		return lane;
	}
	function initializeClassErrorUpdate(update, root, fiber, errorInfo) {
		var getDerivedStateFromError = fiber.type.getDerivedStateFromError;
		if ("function" === typeof getDerivedStateFromError) {
			var error = errorInfo.value;
			update.payload = function() {
				return getDerivedStateFromError(error);
			};
			update.callback = function() {
				logCaughtError(root, fiber, errorInfo);
			};
		}
		var inst = fiber.stateNode;
		null !== inst && "function" === typeof inst.componentDidCatch && (update.callback = function() {
			logCaughtError(root, fiber, errorInfo);
			"function" !== typeof getDerivedStateFromError && (null === legacyErrorBoundariesThatAlreadyFailed ? legacyErrorBoundariesThatAlreadyFailed = /* @__PURE__ */ new Set([this]) : legacyErrorBoundariesThatAlreadyFailed.add(this));
			var stack = errorInfo.stack;
			this.componentDidCatch(errorInfo.value, { componentStack: null !== stack ? stack : "" });
		});
	}
	function throwException(root, returnFiber, sourceFiber, value, rootRenderLanes) {
		sourceFiber.flags |= 32768;
		if (null !== value && "object" === typeof value && "function" === typeof value.then) {
			returnFiber = sourceFiber.alternate;
			null !== returnFiber && propagateParentContextChanges(returnFiber, sourceFiber, rootRenderLanes, !0);
			sourceFiber = suspenseHandlerStackCursor.current;
			if (null !== sourceFiber) {
				switch (sourceFiber.tag) {
					case 31:
					case 13:
					case 19: return null === shellBoundary ? renderDidSuspendDelayIfPossible() : null === sourceFiber.alternate && 0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 3), sourceFiber.flags &= -257, sourceFiber.flags |= 65536, sourceFiber.lanes = rootRenderLanes, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? sourceFiber.updateQueue = /* @__PURE__ */ new Set([value]) : returnFiber.add(value), attachPingListener(root, value, rootRenderLanes)), !1;
					case 22: return sourceFiber.flags |= 65536, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? (returnFiber = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([value])
					}, sourceFiber.updateQueue = returnFiber) : (sourceFiber = returnFiber.retryQueue, null === sourceFiber ? returnFiber.retryQueue = /* @__PURE__ */ new Set([value]) : sourceFiber.add(value)), attachPingListener(root, value, rootRenderLanes)), !1;
				}
				throw Error(formatProdErrorMessage(435, sourceFiber.tag));
			}
			attachPingListener(root, value, rootRenderLanes);
			renderDidSuspendDelayIfPossible();
			return !1;
		}
		if (isHydrating) return returnFiber = suspenseHandlerStackCursor.current, null !== returnFiber ? (0 === (returnFiber.flags & 65536) && (returnFiber.flags |= 256), returnFiber.flags |= 65536, returnFiber.lanes = rootRenderLanes, value !== HydrationMismatchException && (root = Error(formatProdErrorMessage(422), { cause: value }), queueHydrationError(createCapturedValueAtFiber(root, sourceFiber)))) : (value !== HydrationMismatchException && (returnFiber = Error(formatProdErrorMessage(423), { cause: value }), queueHydrationError(createCapturedValueAtFiber(returnFiber, sourceFiber))), root = root.current.alternate, root.flags |= 65536, rootRenderLanes &= -rootRenderLanes, root.lanes |= rootRenderLanes, value = createCapturedValueAtFiber(value, sourceFiber), rootRenderLanes = createRootErrorUpdate(root.stateNode, value, rootRenderLanes), enqueueCapturedUpdate(root, rootRenderLanes), 4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2)), !1;
		var wrapperError = Error(formatProdErrorMessage(520), { cause: value });
		wrapperError = createCapturedValueAtFiber(wrapperError, sourceFiber);
		null === workInProgressRootConcurrentErrors ? workInProgressRootConcurrentErrors = [wrapperError] : workInProgressRootConcurrentErrors.push(wrapperError);
		4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2);
		if (null === returnFiber) return !0;
		value = createCapturedValueAtFiber(value, sourceFiber);
		sourceFiber = returnFiber;
		do {
			switch (sourceFiber.tag) {
				case 3: return sourceFiber.flags |= 65536, root = rootRenderLanes & -rootRenderLanes, sourceFiber.lanes |= root, root = createRootErrorUpdate(sourceFiber.stateNode, value, root), enqueueCapturedUpdate(sourceFiber, root), !1;
				case 1:
					returnFiber = sourceFiber.type;
					wrapperError = sourceFiber.stateNode;
					if (0 === (sourceFiber.flags & 128) && ("function" === typeof returnFiber.getDerivedStateFromError || null !== wrapperError && "function" === typeof wrapperError.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(wrapperError)))) return sourceFiber.flags |= 65536, rootRenderLanes &= -rootRenderLanes, sourceFiber.lanes |= rootRenderLanes, rootRenderLanes = createClassErrorUpdate(rootRenderLanes), initializeClassErrorUpdate(rootRenderLanes, root, sourceFiber, value), enqueueCapturedUpdate(sourceFiber, rootRenderLanes), !1;
					break;
				case 22: if (null !== sourceFiber.memoizedState) return sourceFiber.flags |= 65536, !1;
			}
			sourceFiber = sourceFiber.return;
		} while (null !== sourceFiber);
		return !1;
	}
	var SelectiveHydrationException = Error(formatProdErrorMessage(461)), didReceiveUpdate = !1;
	function reconcileChildren(current, workInProgress, nextChildren, renderLanes) {
		workInProgress.child = null === current ? mountChildFibers(workInProgress, null, nextChildren, renderLanes) : reconcileChildFibers(workInProgress, current.child, nextChildren, renderLanes);
	}
	function updateForwardRef(current, workInProgress, Component, nextProps, renderLanes) {
		Component = Component.render;
		var ref = workInProgress.ref;
		if ("ref" in nextProps) {
			var propsWithoutRef = {};
			for (var key in nextProps) "ref" !== key && (propsWithoutRef[key] = nextProps[key]);
		} else propsWithoutRef = nextProps;
		prepareToReadContext(workInProgress);
		nextProps = renderWithHooks(current, workInProgress, Component, propsWithoutRef, ref, renderLanes);
		key = checkDidRenderIdHook();
		if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		isHydrating && key && pushMaterializedTreeId(workInProgress);
		workInProgress.flags |= 1;
		reconcileChildren(current, workInProgress, nextProps, renderLanes);
		return workInProgress.child;
	}
	function updateMemoComponent(current, workInProgress, Component, nextProps, renderLanes) {
		if (null === current) {
			var type = Component.type;
			if ("function" === typeof type && !shouldConstruct(type) && void 0 === type.defaultProps && null === Component.compare) return workInProgress.tag = 15, workInProgress.type = type, updateSimpleMemoComponent(current, workInProgress, type, nextProps, renderLanes);
			current = createFiberFromTypeAndProps(Component.type, null, nextProps, workInProgress, workInProgress.mode, renderLanes);
			current.ref = workInProgress.ref;
			current.return = workInProgress;
			return workInProgress.child = current;
		}
		type = current.child;
		if (!checkScheduledUpdateOrContext(current, renderLanes)) {
			var prevProps = type.memoizedProps;
			Component = Component.compare;
			Component = null !== Component ? Component : shallowEqual;
			if (Component(prevProps, nextProps) && current.ref === workInProgress.ref) return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		}
		workInProgress.flags |= 1;
		current = createWorkInProgress(type, nextProps);
		current.ref = workInProgress.ref;
		current.return = workInProgress;
		return workInProgress.child = current;
	}
	function updateSimpleMemoComponent(current, workInProgress, Component, nextProps, renderLanes) {
		if (null !== current) {
			var prevProps = current.memoizedProps;
			if (shallowEqual(prevProps, nextProps) && current.ref === workInProgress.ref) if (didReceiveUpdate = !1, workInProgress.pendingProps = nextProps = prevProps, checkScheduledUpdateOrContext(current, renderLanes)) 0 !== (current.flags & 131072) && (didReceiveUpdate = !0);
			else return workInProgress.lanes = current.lanes, bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		}
		return updateFunctionComponent(current, workInProgress, Component, nextProps, renderLanes);
	}
	function updateOffscreenComponent(current, workInProgress, renderLanes, nextProps) {
		var nextChildren = nextProps.children, prevState = null !== current ? current.memoizedState : null;
		null === current && null === workInProgress.stateNode && (workInProgress.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		});
		if ("hidden" === nextProps.mode) {
			if (0 !== (workInProgress.flags & 128)) {
				prevState = null !== prevState ? prevState.baseLanes | renderLanes : renderLanes;
				if (null !== current) {
					nextProps = workInProgress.child = current.child;
					for (nextChildren = 0; null !== nextProps;) nextChildren = nextChildren | nextProps.lanes | nextProps.childLanes, nextProps = nextProps.sibling;
					nextProps = nextChildren & ~prevState;
				} else nextProps = 0, workInProgress.child = null;
				return deferHiddenOffscreenComponent(current, workInProgress, prevState, renderLanes, nextProps);
			}
			if (0 !== (renderLanes & 536870912)) workInProgress.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, null !== current && pushTransition(workInProgress, null !== prevState ? prevState.cachePool : null), null !== prevState ? pushHiddenContext(workInProgress, prevState) : reuseHiddenContextOnStack(), pushOffscreenSuspenseHandler(workInProgress);
			else return nextProps = workInProgress.lanes = 536870912, deferHiddenOffscreenComponent(current, workInProgress, null !== prevState ? prevState.baseLanes | renderLanes : renderLanes, renderLanes, nextProps);
		} else null !== prevState ? (pushTransition(workInProgress, prevState.cachePool), pushHiddenContext(workInProgress, prevState), reuseSuspenseHandlerOnStack(), workInProgress.memoizedState = null) : (null !== current && pushTransition(workInProgress, null), reuseHiddenContextOnStack(), reuseSuspenseHandlerOnStack());
		reconcileChildren(current, workInProgress, nextChildren, renderLanes);
		return workInProgress.child;
	}
	function bailoutOffscreenComponent(current, workInProgress) {
		null !== current && 22 === current.tag || null !== workInProgress.stateNode || (workInProgress.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		});
		return workInProgress.sibling;
	}
	function deferHiddenOffscreenComponent(current, workInProgress, nextBaseLanes, renderLanes, remainingChildLanes) {
		var JSCompiler_inline_result = peekCacheFromPool();
		JSCompiler_inline_result = null === JSCompiler_inline_result ? null : {
			parent: CacheContext._currentValue,
			pool: JSCompiler_inline_result
		};
		workInProgress.memoizedState = {
			baseLanes: nextBaseLanes,
			cachePool: JSCompiler_inline_result
		};
		null !== current && pushTransition(workInProgress, null);
		reuseHiddenContextOnStack();
		pushOffscreenSuspenseHandler(workInProgress);
		null !== current && propagateParentContextChanges(current, workInProgress, renderLanes, !0);
		workInProgress.childLanes = remainingChildLanes;
		return null;
	}
	function mountActivityChildren(workInProgress, nextProps) {
		nextProps = mountWorkInProgressOffscreenFiber({
			mode: nextProps.mode,
			children: nextProps.children
		}, workInProgress.mode);
		nextProps.ref = workInProgress.ref;
		workInProgress.child = nextProps;
		nextProps.return = workInProgress;
		return nextProps;
	}
	function retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes) {
		reconcileChildFibers(workInProgress, current.child, null, renderLanes);
		current = mountActivityChildren(workInProgress, workInProgress.pendingProps);
		current.flags |= 2;
		popSuspenseHandler(workInProgress);
		workInProgress.memoizedState = null;
		return current;
	}
	function updateActivityComponent(current, workInProgress, renderLanes) {
		var nextProps = workInProgress.pendingProps, didSuspend = 0 !== (workInProgress.flags & 128);
		workInProgress.flags &= -129;
		if (null === current) {
			if (isHydrating) {
				if ("hidden" === nextProps.mode) return current = mountActivityChildren(workInProgress, nextProps), workInProgress.lanes = 536870912, current.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, bailoutOffscreenComponent(null, current);
				pushDehydratedActivitySuspenseHandler(workInProgress);
				(current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(current, rootOrSingletonContext), current = null !== current && "&" === current.data ? current : null, null !== current && (workInProgress.memoizedState = {
					dehydrated: current,
					treeContext: null !== treeContextProvider ? {
						id: treeContextId,
						overflow: treeContextOverflow
					} : null,
					retryLane: 536870912,
					hydrationErrors: null
				}, renderLanes = createFiberFromDehydratedFragment(current), renderLanes.return = workInProgress, workInProgress.child = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null)) : current = null;
				if (null === current) throw throwOnHydrationMismatch(workInProgress);
				workInProgress.lanes = 536870912;
				return null;
			}
			return mountActivityChildren(workInProgress, nextProps);
		}
		var prevState = current.memoizedState;
		if (null !== prevState) {
			var dehydrated = prevState.dehydrated;
			pushDehydratedActivitySuspenseHandler(workInProgress);
			if (didSuspend) if (workInProgress.flags & 256) workInProgress.flags &= -257, workInProgress = retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes);
			else if (null !== workInProgress.memoizedState) workInProgress.child = current.child, workInProgress.flags |= 128, workInProgress = null;
			else throw Error(formatProdErrorMessage(558));
			else if (didReceiveUpdate || propagateParentContextChanges(current, workInProgress, renderLanes, !1), didSuspend = 0 !== (renderLanes & current.childLanes), didReceiveUpdate || didSuspend) {
				if (null === currentTreeHiddenStackCursor.current) {
					nextProps = workInProgressRoot;
					if (null !== nextProps && (dehydrated = getBumpedLaneForHydration(nextProps, renderLanes), 0 !== dehydrated && dehydrated !== prevState.retryLane)) throw prevState.retryLane = dehydrated, enqueueConcurrentRenderForLane(current, dehydrated), scheduleUpdateOnFiber(nextProps, current, dehydrated), SelectiveHydrationException;
					renderDidSuspendDelayIfPossible();
				}
				workInProgress = retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes);
			} else current = prevState.treeContext, nextHydratableInstance = getNextHydratable(dehydrated.nextSibling), hydrationParentFiber = workInProgress, isHydrating = !0, hydrationErrors = null, rootOrSingletonContext = !1, null !== current && restoreSuspendedTreeContext(workInProgress, current), workInProgress = mountActivityChildren(workInProgress, nextProps), workInProgress.flags |= 0x8001000;
			return workInProgress;
		}
		current = createWorkInProgress(current.child, {
			mode: nextProps.mode,
			children: nextProps.children
		});
		current.ref = workInProgress.ref;
		workInProgress.child = current;
		current.return = workInProgress;
		return current;
	}
	function markRef(current, workInProgress) {
		var ref = workInProgress.ref;
		if (null === ref) null !== current && null !== current.ref && (workInProgress.flags |= 4194816);
		else {
			if ("function" !== typeof ref && "object" !== typeof ref) throw Error(formatProdErrorMessage(284));
			if (null === current || current.ref !== ref) workInProgress.flags |= 4194816;
		}
	}
	function updateFunctionComponent(current, workInProgress, Component, nextProps, renderLanes) {
		prepareToReadContext(workInProgress);
		Component = renderWithHooks(current, workInProgress, Component, nextProps, void 0, renderLanes);
		nextProps = checkDidRenderIdHook();
		if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		isHydrating && nextProps && pushMaterializedTreeId(workInProgress);
		workInProgress.flags |= 1;
		reconcileChildren(current, workInProgress, Component, renderLanes);
		return workInProgress.child;
	}
	function replayFunctionComponent(current, workInProgress, nextProps, Component, secondArg, renderLanes) {
		prepareToReadContext(workInProgress);
		workInProgress.updateQueue = null;
		nextProps = renderWithHooksAgain(workInProgress, Component, nextProps, secondArg);
		finishRenderingHooks(current);
		Component = checkDidRenderIdHook();
		if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		isHydrating && Component && pushMaterializedTreeId(workInProgress);
		workInProgress.flags |= 1;
		reconcileChildren(current, workInProgress, nextProps, renderLanes);
		return workInProgress.child;
	}
	function updateClassComponent(current, workInProgress, Component, nextProps, renderLanes) {
		prepareToReadContext(workInProgress);
		if (null === workInProgress.stateNode) {
			var context = emptyContextObject, contextType = Component.contextType;
			"object" === typeof contextType && null !== contextType && (context = readContext(contextType));
			context = new Component(nextProps, context);
			workInProgress.memoizedState = null !== context.state && void 0 !== context.state ? context.state : null;
			context.updater = classComponentUpdater;
			workInProgress.stateNode = context;
			context._reactInternals = workInProgress;
			context = workInProgress.stateNode;
			context.props = nextProps;
			context.state = workInProgress.memoizedState;
			context.refs = {};
			initializeUpdateQueue(workInProgress);
			contextType = Component.contextType;
			context.context = "object" === typeof contextType && null !== contextType ? readContext(contextType) : emptyContextObject;
			context.state = workInProgress.memoizedState;
			contextType = Component.getDerivedStateFromProps;
			"function" === typeof contextType && (applyDerivedStateFromProps(workInProgress, Component, contextType, nextProps), context.state = workInProgress.memoizedState);
			"function" === typeof Component.getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || (contextType = context.state, "function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount(), contextType !== context.state && classComponentUpdater.enqueueReplaceState(context, context.state, null), processUpdateQueue(workInProgress, nextProps, context, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction(), context.state = workInProgress.memoizedState);
			"function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308);
			nextProps = !0;
		} else if (null === current) {
			context = workInProgress.stateNode;
			var unresolvedOldProps = workInProgress.memoizedProps, oldProps = resolveClassComponentProps(Component, unresolvedOldProps);
			context.props = oldProps;
			var oldContext = context.context, contextType$jscomp$0 = Component.contextType;
			contextType = emptyContextObject;
			"object" === typeof contextType$jscomp$0 && null !== contextType$jscomp$0 && (contextType = readContext(contextType$jscomp$0));
			var getDerivedStateFromProps = Component.getDerivedStateFromProps;
			contextType$jscomp$0 = "function" === typeof getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate;
			unresolvedOldProps = workInProgress.pendingProps !== unresolvedOldProps;
			contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (unresolvedOldProps || oldContext !== contextType) && callComponentWillReceiveProps(workInProgress, context, nextProps, contextType);
			hasForceUpdate = !1;
			var oldState = workInProgress.memoizedState;
			context.state = oldState;
			processUpdateQueue(workInProgress, nextProps, context, renderLanes);
			suspendIfUpdateReadFromEntangledAsyncAction();
			oldContext = workInProgress.memoizedState;
			unresolvedOldProps || oldState !== oldContext || hasForceUpdate ? ("function" === typeof getDerivedStateFromProps && (applyDerivedStateFromProps(workInProgress, Component, getDerivedStateFromProps, nextProps), oldContext = workInProgress.memoizedState), (oldProps = hasForceUpdate || checkShouldComponentUpdate(workInProgress, Component, oldProps, nextProps, oldState, oldContext, contextType)) ? (contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || ("function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount()), "function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308)) : ("function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308), workInProgress.memoizedProps = nextProps, workInProgress.memoizedState = oldContext), context.props = nextProps, context.state = oldContext, context.context = contextType, nextProps = oldProps) : ("function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308), nextProps = !1);
		} else {
			context = workInProgress.stateNode;
			cloneUpdateQueue(current, workInProgress);
			contextType = workInProgress.memoizedProps;
			contextType$jscomp$0 = resolveClassComponentProps(Component, contextType);
			context.props = contextType$jscomp$0;
			getDerivedStateFromProps = workInProgress.pendingProps;
			oldState = context.context;
			oldContext = Component.contextType;
			oldProps = emptyContextObject;
			"object" === typeof oldContext && null !== oldContext && (oldProps = readContext(oldContext));
			unresolvedOldProps = Component.getDerivedStateFromProps;
			(oldContext = "function" === typeof unresolvedOldProps || "function" === typeof context.getSnapshotBeforeUpdate) || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (contextType !== getDerivedStateFromProps || oldState !== oldProps) && callComponentWillReceiveProps(workInProgress, context, nextProps, oldProps);
			hasForceUpdate = !1;
			oldState = workInProgress.memoizedState;
			context.state = oldState;
			processUpdateQueue(workInProgress, nextProps, context, renderLanes);
			suspendIfUpdateReadFromEntangledAsyncAction();
			var newState = workInProgress.memoizedState;
			contextType !== getDerivedStateFromProps || oldState !== newState || hasForceUpdate || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies) ? ("function" === typeof unresolvedOldProps && (applyDerivedStateFromProps(workInProgress, Component, unresolvedOldProps, nextProps), newState = workInProgress.memoizedState), (contextType$jscomp$0 = hasForceUpdate || checkShouldComponentUpdate(workInProgress, Component, contextType$jscomp$0, nextProps, oldState, newState, oldProps) || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies)) ? (oldContext || "function" !== typeof context.UNSAFE_componentWillUpdate && "function" !== typeof context.componentWillUpdate || ("function" === typeof context.componentWillUpdate && context.componentWillUpdate(nextProps, newState, oldProps), "function" === typeof context.UNSAFE_componentWillUpdate && context.UNSAFE_componentWillUpdate(nextProps, newState, oldProps)), "function" === typeof context.componentDidUpdate && (workInProgress.flags |= 4), "function" === typeof context.getSnapshotBeforeUpdate && (workInProgress.flags |= 1024)) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 1024), workInProgress.memoizedProps = nextProps, workInProgress.memoizedState = newState), context.props = nextProps, context.state = newState, context.context = oldProps, nextProps = contextType$jscomp$0) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 1024), nextProps = !1);
		}
		context = nextProps;
		markRef(current, workInProgress);
		nextProps = 0 !== (workInProgress.flags & 128);
		context || nextProps ? (context = workInProgress.stateNode, Component = nextProps && "function" !== typeof Component.getDerivedStateFromError ? null : context.render(), workInProgress.flags |= 1, null !== current && nextProps ? (workInProgress.child = reconcileChildFibers(workInProgress, current.child, null, renderLanes), workInProgress.child = reconcileChildFibers(workInProgress, null, Component, renderLanes)) : reconcileChildren(current, workInProgress, Component, renderLanes), workInProgress.memoizedState = context.state, current = workInProgress.child) : current = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		return current;
	}
	function mountHostRootWithoutHydrating(current, workInProgress, nextChildren, renderLanes) {
		resetHydrationState();
		workInProgress.flags |= 256;
		reconcileChildren(current, workInProgress, nextChildren, renderLanes);
		return workInProgress.child;
	}
	var SUSPENDED_MARKER = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function mountSuspenseOffscreenState(renderLanes) {
		return {
			baseLanes: renderLanes,
			cachePool: getSuspendedCache()
		};
	}
	function getRemainingWorkInPrimaryTree(current, primaryTreeDidDefer, renderLanes) {
		current = null !== current ? current.childLanes & ~renderLanes : 0;
		primaryTreeDidDefer && (current |= workInProgressDeferredLane);
		return current;
	}
	function updateSuspenseComponent(current, workInProgress, renderLanes) {
		var nextProps = workInProgress.pendingProps, showFallback = !1, didSuspend = 0 !== (workInProgress.flags & 128), JSCompiler_temp;
		(JSCompiler_temp = didSuspend) || (JSCompiler_temp = null !== current && null === current.memoizedState ? !1 : 0 !== (suspenseStackCursor.current & 2));
		JSCompiler_temp && (showFallback = !0, workInProgress.flags &= -129);
		JSCompiler_temp = 0 !== (workInProgress.flags & 32);
		workInProgress.flags &= -33;
		if (null === current) {
			if (isHydrating) {
				showFallback ? pushPrimaryTreeSuspenseHandler(workInProgress) : reuseSuspenseHandlerOnStack();
				(current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(current, rootOrSingletonContext), current = null !== current && "&" !== current.data ? current : null, null !== current && (workInProgress.memoizedState = {
					dehydrated: current,
					treeContext: null !== treeContextProvider ? {
						id: treeContextId,
						overflow: treeContextOverflow
					} : null,
					retryLane: 536870912,
					hydrationErrors: null
				}, renderLanes = createFiberFromDehydratedFragment(current), renderLanes.return = workInProgress, workInProgress.child = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null)) : current = null;
				if (null === current) throw throwOnHydrationMismatch(workInProgress);
				isSuspenseInstanceFallback(current) ? workInProgress.lanes = 32 : workInProgress.lanes = 536870912;
				return null;
			}
			didSuspend = nextProps.children;
			nextProps = nextProps.fallback;
			if (showFallback) return reuseSuspenseHandlerOnStack(), showFallback = workInProgress.mode, didSuspend = mountWorkInProgressOffscreenFiber({
				mode: "hidden",
				children: didSuspend
			}, showFallback), nextProps = createFiberFromFragment(nextProps, showFallback, renderLanes, null), didSuspend.return = workInProgress, nextProps.return = workInProgress, didSuspend.sibling = nextProps, workInProgress.child = didSuspend, nextProps = workInProgress.child, nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes), nextProps.childLanes = getRemainingWorkInPrimaryTree(current, JSCompiler_temp, renderLanes), workInProgress.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(null, nextProps);
			pushPrimaryTreeSuspenseHandler(workInProgress);
			return mountSuspensePrimaryChildren(workInProgress, didSuspend);
		}
		var prevState = current.memoizedState;
		if (null !== prevState) {
			var dehydrated$96 = prevState.dehydrated;
			if (null !== dehydrated$96) return updateDehydratedSuspenseComponent(current, workInProgress, didSuspend, JSCompiler_temp, nextProps, dehydrated$96, prevState, renderLanes);
		}
		if (showFallback) return reuseSuspenseHandlerOnStack(), showFallback = nextProps.fallback, didSuspend = workInProgress.mode, prevState = current.child, dehydrated$96 = prevState.sibling, nextProps = createWorkInProgress(prevState, {
			mode: "hidden",
			children: nextProps.children
		}), nextProps.subtreeFlags = prevState.subtreeFlags & 0x47f00000, null !== dehydrated$96 ? showFallback = createWorkInProgress(dehydrated$96, showFallback) : (showFallback = createFiberFromFragment(showFallback, didSuspend, renderLanes, null), showFallback.flags |= 2), showFallback.return = workInProgress, nextProps.return = workInProgress, nextProps.sibling = showFallback, workInProgress.child = nextProps, bailoutOffscreenComponent(null, nextProps), nextProps = workInProgress.child, showFallback = current.child.memoizedState, null === showFallback ? showFallback = mountSuspenseOffscreenState(renderLanes) : (didSuspend = showFallback.cachePool, null !== didSuspend ? (prevState = CacheContext._currentValue, didSuspend = didSuspend.parent !== prevState ? {
			parent: prevState,
			pool: prevState
		} : didSuspend) : didSuspend = getSuspendedCache(), showFallback = {
			baseLanes: showFallback.baseLanes | renderLanes,
			cachePool: didSuspend
		}), nextProps.memoizedState = showFallback, nextProps.childLanes = getRemainingWorkInPrimaryTree(current, JSCompiler_temp, renderLanes), workInProgress.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(current.child, nextProps);
		pushPrimaryTreeSuspenseHandler(workInProgress);
		renderLanes = current.child;
		current = renderLanes.sibling;
		renderLanes = createWorkInProgress(renderLanes, {
			mode: "visible",
			children: nextProps.children
		});
		renderLanes.return = workInProgress;
		renderLanes.sibling = null;
		null !== current && (JSCompiler_temp = workInProgress.deletions, null === JSCompiler_temp ? (workInProgress.deletions = [current], workInProgress.flags |= 16) : JSCompiler_temp.push(current));
		workInProgress.child = renderLanes;
		workInProgress.memoizedState = null;
		return renderLanes;
	}
	function mountSuspensePrimaryChildren(workInProgress, primaryChildren) {
		primaryChildren = mountWorkInProgressOffscreenFiber({
			mode: "visible",
			children: primaryChildren
		}, workInProgress.mode);
		primaryChildren.return = workInProgress;
		return workInProgress.child = primaryChildren;
	}
	function mountWorkInProgressOffscreenFiber(offscreenProps, mode) {
		offscreenProps = createFiberImplClass(22, offscreenProps, null, mode);
		offscreenProps.lanes = 0;
		return offscreenProps;
	}
	function retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes) {
		reconcileChildFibers(workInProgress, current.child, null, renderLanes);
		current = mountSuspensePrimaryChildren(workInProgress, workInProgress.pendingProps.children);
		current.flags |= 2;
		workInProgress.memoizedState = null;
		return current;
	}
	function updateDehydratedSuspenseComponent(current, workInProgress, didSuspend, didPrimaryChildrenDefer, nextProps, suspenseInstance, suspenseState, renderLanes) {
		if (didSuspend) {
			if (workInProgress.flags & 256) return pushPrimaryTreeSuspenseHandler(workInProgress), workInProgress.flags &= -257, retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
			if (null !== workInProgress.memoizedState) return reuseSuspenseHandlerOnStack(), workInProgress.child = current.child, workInProgress.flags |= 128, null;
			reuseSuspenseHandlerOnStack();
			suspenseInstance = nextProps.fallback;
			suspenseState = workInProgress.mode;
			nextProps = mountWorkInProgressOffscreenFiber({
				mode: "visible",
				children: nextProps.children
			}, suspenseState);
			suspenseInstance = createFiberFromFragment(suspenseInstance, suspenseState, renderLanes, null);
			suspenseInstance.flags |= 2;
			nextProps.return = workInProgress;
			suspenseInstance.return = workInProgress;
			nextProps.sibling = suspenseInstance;
			workInProgress.child = nextProps;
			reconcileChildFibers(workInProgress, current.child, null, renderLanes);
			nextProps = workInProgress.child;
			nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes);
			nextProps.childLanes = getRemainingWorkInPrimaryTree(current, didPrimaryChildrenDefer, renderLanes);
			workInProgress.memoizedState = SUSPENDED_MARKER;
			return bailoutOffscreenComponent(null, nextProps);
		}
		pushPrimaryTreeSuspenseHandler(workInProgress);
		if (isSuspenseInstanceFallback(suspenseInstance)) {
			didPrimaryChildrenDefer = suspenseInstance.nextSibling && suspenseInstance.nextSibling.dataset;
			if (didPrimaryChildrenDefer) var digest = didPrimaryChildrenDefer.dgst;
			didPrimaryChildrenDefer = digest;
			"" !== didPrimaryChildrenDefer && (nextProps = Error(formatProdErrorMessage(419)), nextProps.stack = "", nextProps.digest = didPrimaryChildrenDefer, queueHydrationError({
				value: nextProps,
				source: null,
				stack: null
			}));
			return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
		}
		didReceiveUpdate || propagateParentContextChanges(current, workInProgress, renderLanes, !1);
		didPrimaryChildrenDefer = 0 !== (renderLanes & current.childLanes);
		if (didReceiveUpdate || didPrimaryChildrenDefer) {
			if (null !== currentTreeHiddenStackCursor.current) return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
			didPrimaryChildrenDefer = workInProgressRoot;
			if (null !== didPrimaryChildrenDefer && (nextProps = getBumpedLaneForHydration(didPrimaryChildrenDefer, renderLanes), 0 !== nextProps && nextProps !== suspenseState.retryLane)) throw suspenseState.retryLane = nextProps, enqueueConcurrentRenderForLane(current, nextProps), scheduleUpdateOnFiber(didPrimaryChildrenDefer, current, nextProps), SelectiveHydrationException;
			isSuspenseInstancePending(suspenseInstance) || renderDidSuspendDelayIfPossible();
			return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
		}
		if (isSuspenseInstancePending(suspenseInstance)) return workInProgress.flags |= 192, workInProgress.child = current.child, null;
		current = suspenseState.treeContext;
		nextHydratableInstance = getNextHydratable(suspenseInstance.nextSibling);
		hydrationParentFiber = workInProgress;
		isHydrating = !0;
		hydrationErrors = null;
		rootOrSingletonContext = !1;
		null !== current && restoreSuspendedTreeContext(workInProgress, current);
		workInProgress = mountSuspensePrimaryChildren(workInProgress, nextProps.children);
		workInProgress.flags |= 0x8001000;
		return workInProgress;
	}
	function scheduleSuspenseWorkOnFiber(fiber, renderLanes, propagationRoot) {
		fiber.lanes |= renderLanes;
		var alternate = fiber.alternate;
		null !== alternate && (alternate.lanes |= renderLanes);
		scheduleContextWorkOnParentPath(fiber.return, renderLanes, propagationRoot);
	}
	function findLastContentRow(firstChild) {
		for (var lastContentRow = null; null !== firstChild;) {
			var currentRow = firstChild.alternate;
			null !== currentRow && null === findFirstSuspended(currentRow) && (lastContentRow = firstChild);
			firstChild = firstChild.sibling;
		}
		return lastContentRow;
	}
	function initSuspenseListRenderState(workInProgress, isBackwards, tail, lastContentRow, tailMode, treeForkCount) {
		var renderState = workInProgress.memoizedState;
		null === renderState ? workInProgress.memoizedState = {
			isBackwards,
			rendering: null,
			renderingStartTime: 0,
			last: lastContentRow,
			tail,
			tailMode,
			treeForkCount
		} : (renderState.isBackwards = isBackwards, renderState.rendering = null, renderState.renderingStartTime = 0, renderState.last = lastContentRow, renderState.tail = tail, renderState.tailMode = tailMode, renderState.treeForkCount = treeForkCount);
	}
	function reverseChildren(fiber) {
		var row = fiber.child;
		for (fiber.child = null; null !== row;) {
			var nextRow = row.sibling;
			row.sibling = fiber.child;
			fiber.child = row;
			row = nextRow;
		}
	}
	function updateSuspenseListComponent(current, workInProgress, renderLanes) {
		var nextProps = workInProgress.pendingProps, revealOrder = nextProps.revealOrder, tailMode = nextProps.tail;
		nextProps = nextProps.children;
		var suspenseContext = suspenseStackCursor.current;
		if (workInProgress.flags & 128) return pushSuspenseListContext(workInProgress, suspenseContext), null;
		var shouldForceFallback = 0 !== (suspenseContext & 2);
		shouldForceFallback ? (suspenseContext = suspenseContext & 1 | 2, workInProgress.flags |= 128) : suspenseContext &= 1;
		pushSuspenseListContext(workInProgress, suspenseContext);
		"backwards" === revealOrder && null !== current ? (reverseChildren(current), reconcileChildren(current, workInProgress, nextProps, renderLanes), reverseChildren(current)) : reconcileChildren(current, workInProgress, nextProps, renderLanes);
		nextProps = isHydrating ? treeForkCount : 0;
		if (!shouldForceFallback && null !== current && 0 !== (current.flags & 128)) a: for (current = workInProgress.child; null !== current;) {
			if (13 === current.tag) null !== current.memoizedState && scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
			else if (19 === current.tag) scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
			else if (null !== current.child) {
				current.child.return = current;
				current = current.child;
				continue;
			}
			if (current === workInProgress) break a;
			for (; null === current.sibling;) {
				if (null === current.return || current.return === workInProgress) break a;
				current = current.return;
			}
			current.sibling.return = current.return;
			current = current.sibling;
		}
		switch (revealOrder) {
			case "backwards":
				renderLanes = findLastContentRow(workInProgress.child);
				null === renderLanes ? (revealOrder = workInProgress.child, workInProgress.child = null) : (revealOrder = renderLanes.sibling, renderLanes.sibling = null, reverseChildren(workInProgress));
				initSuspenseListRenderState(workInProgress, !0, revealOrder, null, tailMode, nextProps);
				break;
			case "unstable_legacy-backwards":
				renderLanes = null;
				revealOrder = workInProgress.child;
				for (workInProgress.child = null; null !== revealOrder;) {
					current = revealOrder.alternate;
					if (null !== current && null === findFirstSuspended(current)) {
						workInProgress.child = revealOrder;
						break;
					}
					current = revealOrder.sibling;
					revealOrder.sibling = renderLanes;
					renderLanes = revealOrder;
					revealOrder = current;
				}
				initSuspenseListRenderState(workInProgress, !0, renderLanes, null, tailMode, nextProps);
				break;
			case "together":
				initSuspenseListRenderState(workInProgress, !1, null, null, void 0, nextProps);
				break;
			case "independent":
				workInProgress.memoizedState = null;
				break;
			default: renderLanes = findLastContentRow(workInProgress.child), null === renderLanes ? (revealOrder = workInProgress.child, workInProgress.child = null) : (revealOrder = renderLanes.sibling, renderLanes.sibling = null), initSuspenseListRenderState(workInProgress, !1, revealOrder, renderLanes, tailMode, nextProps);
		}
		return workInProgress.child;
	}
	function updateContextProvider(current, workInProgress, renderLanes) {
		var newProps = workInProgress.pendingProps;
		pushProvider(workInProgress, workInProgress.type, newProps.value);
		reconcileChildren(current, workInProgress, newProps.children, renderLanes);
		return workInProgress.child;
	}
	function bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes) {
		null !== current && (workInProgress.dependencies = current.dependencies);
		workInProgressRootSkippedLanes |= workInProgress.lanes;
		if (0 === (renderLanes & workInProgress.childLanes)) if (null !== current) {
			if (propagateParentContextChanges(current, workInProgress, renderLanes, !1), 0 === (renderLanes & workInProgress.childLanes)) return null;
		} else return null;
		if (null !== current && workInProgress.child !== current.child) throw Error(formatProdErrorMessage(153));
		if (null !== workInProgress.child) {
			current = workInProgress.child;
			renderLanes = createWorkInProgress(current, current.pendingProps);
			workInProgress.child = renderLanes;
			for (renderLanes.return = workInProgress; null !== current.sibling;) current = current.sibling, renderLanes = renderLanes.sibling = createWorkInProgress(current, current.pendingProps), renderLanes.return = workInProgress;
			renderLanes.sibling = null;
		}
		return workInProgress.child;
	}
	function checkScheduledUpdateOrContext(current, renderLanes) {
		if (0 !== (current.lanes & renderLanes)) return !0;
		current = current.dependencies;
		return null !== current && checkIfContextChanged(current) ? !0 : !1;
	}
	function attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress, renderLanes) {
		switch (workInProgress.tag) {
			case 3:
				pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
				pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
				resetHydrationState();
				break;
			case 27:
			case 5:
				pushHostContext(workInProgress);
				break;
			case 4:
				pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
				break;
			case 10:
				pushProvider(workInProgress, workInProgress.type, workInProgress.memoizedProps.value);
				break;
			case 31:
				if (null !== workInProgress.memoizedState) return workInProgress.flags |= 128, pushDehydratedActivitySuspenseHandler(workInProgress), null;
				break;
			case 13:
				var state$108 = workInProgress.memoizedState;
				if (null !== state$108) {
					if (null !== state$108.dehydrated) return pushPrimaryTreeSuspenseHandler(workInProgress), workInProgress.flags |= 128, null;
					state$108 = propagateParentContextChanges(current, workInProgress, renderLanes, !1);
					var primaryChildLanes = workInProgress.child.childLanes;
					if (state$108 || 0 !== (renderLanes & primaryChildLanes)) return updateSuspenseComponent(current, workInProgress, renderLanes);
					pushPrimaryTreeSuspenseHandler(workInProgress);
					current = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
					return null !== current ? current.sibling : null;
				}
				pushPrimaryTreeSuspenseHandler(workInProgress);
				break;
			case 19:
				if (workInProgress.flags & 128) return updateSuspenseListComponent(current, workInProgress, renderLanes);
				primaryChildLanes = 0 !== (current.flags & 128);
				state$108 = 0 !== (renderLanes & workInProgress.childLanes);
				state$108 || (propagateParentContextChanges(current, workInProgress, renderLanes, !1), state$108 = 0 !== (renderLanes & workInProgress.childLanes));
				if (primaryChildLanes) {
					if (state$108) return updateSuspenseListComponent(current, workInProgress, renderLanes);
					workInProgress.flags |= 128;
				}
				primaryChildLanes = workInProgress.memoizedState;
				null !== primaryChildLanes && (primaryChildLanes.rendering = null, primaryChildLanes.tail = null, primaryChildLanes.lastEffect = null);
				pushSuspenseListContext(workInProgress, suspenseStackCursor.current);
				if (state$108) break;
				else return null;
			case 22: return workInProgress.lanes = 0, updateOffscreenComponent(current, workInProgress, renderLanes, workInProgress.pendingProps);
			case 24: pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
		}
		return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
	}
	function beginWork(current, workInProgress, renderLanes) {
		if (null !== current) if (current.memoizedProps !== workInProgress.pendingProps) didReceiveUpdate = !0;
		else {
			if (!checkScheduledUpdateOrContext(current, renderLanes) && 0 === (workInProgress.flags & 128)) return didReceiveUpdate = !1, attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress, renderLanes);
			didReceiveUpdate = 0 !== (current.flags & 131072) ? !0 : !1;
		}
		else didReceiveUpdate = !1, isHydrating && 0 !== (workInProgress.flags & 1048576) && pushTreeId(workInProgress, treeForkCount, workInProgress.index);
		workInProgress.lanes = 0;
		switch (workInProgress.tag) {
			case 16:
				a: {
					var props = workInProgress.pendingProps;
					current = resolveLazy(workInProgress.elementType);
					workInProgress.type = current;
					if ("function" === typeof current) shouldConstruct(current) ? (props = resolveClassComponentProps(current, props), workInProgress.tag = 1, workInProgress = updateClassComponent(null, workInProgress, current, props, renderLanes)) : (workInProgress.tag = 0, workInProgress = updateFunctionComponent(null, workInProgress, current, props, renderLanes));
					else {
						if (void 0 !== current && null !== current) {
							var $$typeof = current.$$typeof;
							if ($$typeof === REACT_FORWARD_REF_TYPE) {
								workInProgress.tag = 11;
								workInProgress = updateForwardRef(null, workInProgress, current, props, renderLanes);
								break a;
							} else if ($$typeof === REACT_MEMO_TYPE) {
								workInProgress.tag = 14;
								workInProgress = updateMemoComponent(null, workInProgress, current, props, renderLanes);
								break a;
							} else if ($$typeof === REACT_CONTEXT_TYPE) {
								workInProgress.tag = 10;
								workInProgress.type = current;
								workInProgress = updateContextProvider(null, workInProgress, renderLanes);
								break a;
							}
						}
						workInProgress = getComponentNameFromType(current) || current;
						throw Error(formatProdErrorMessage(306, workInProgress, ""));
					}
				}
				return workInProgress;
			case 0: return updateFunctionComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 1: return props = workInProgress.type, $$typeof = resolveClassComponentProps(props, workInProgress.pendingProps), updateClassComponent(current, workInProgress, props, $$typeof, renderLanes);
			case 3:
				a: {
					pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
					if (null === current) throw Error(formatProdErrorMessage(387));
					props = workInProgress.pendingProps;
					var prevState = workInProgress.memoizedState;
					$$typeof = prevState.element;
					cloneUpdateQueue(current, workInProgress);
					processUpdateQueue(workInProgress, props, null, renderLanes);
					var nextState = workInProgress.memoizedState;
					props = nextState.cache;
					pushProvider(workInProgress, CacheContext, props);
					props !== prevState.cache && propagateContextChanges(workInProgress, [CacheContext], renderLanes, !0);
					suspendIfUpdateReadFromEntangledAsyncAction();
					props = nextState.element;
					if (prevState.isDehydrated) if (prevState = {
						element: props,
						isDehydrated: !1,
						cache: nextState.cache
					}, workInProgress.updateQueue.baseState = prevState, workInProgress.memoizedState = prevState, workInProgress.flags & 256) {
						workInProgress = mountHostRootWithoutHydrating(current, workInProgress, props, renderLanes);
						break a;
					} else if (props !== $$typeof) {
						$$typeof = createCapturedValueAtFiber(Error(formatProdErrorMessage(424)), workInProgress);
						queueHydrationError($$typeof);
						workInProgress = mountHostRootWithoutHydrating(current, workInProgress, props, renderLanes);
						break a;
					} else {
						current = workInProgress.stateNode.containerInfo;
						switch (current.nodeType) {
							case 9:
								current = current.body;
								break;
							default: current = "HTML" === current.nodeName ? current.ownerDocument.body : current;
						}
						nextHydratableInstance = getNextHydratable(current.firstChild);
						hydrationParentFiber = workInProgress;
						isHydrating = !0;
						hydrationErrors = null;
						rootOrSingletonContext = !0;
						renderLanes = mountChildFibers(workInProgress, null, props, renderLanes);
						for (workInProgress.child = renderLanes; renderLanes;) renderLanes.flags = renderLanes.flags & -3 | 0x8001000, renderLanes = renderLanes.sibling;
					}
					else {
						resetHydrationState();
						if (props === $$typeof) {
							workInProgress = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
							break a;
						}
						reconcileChildren(current, workInProgress, props, renderLanes);
					}
					workInProgress = workInProgress.child;
				}
				return workInProgress;
			case 26: return markRef(current, workInProgress), null === current ? (renderLanes = getResource(workInProgress.type, null, workInProgress.pendingProps, null)) ? workInProgress.memoizedState = renderLanes : isHydrating || (workInProgress.stateNode = createHoistableInstance(workInProgress.type, workInProgress.pendingProps, rootInstanceStackCursor.current, workInProgress)) : workInProgress.memoizedState = getResource(workInProgress.type, current.memoizedProps, workInProgress.pendingProps, current.memoizedState), null;
			case 27: return pushHostContext(workInProgress), null === current && isHydrating && (props = workInProgress.stateNode = resolveSingletonInstance(workInProgress.type, workInProgress.pendingProps, rootInstanceStackCursor.current), hydrationParentFiber = workInProgress, rootOrSingletonContext = !0, $$typeof = nextHydratableInstance, isSingletonScope(workInProgress.type) ? (previousHydratableOnEnteringScopedSingleton = $$typeof, nextHydratableInstance = getNextHydratable(props.firstChild)) : nextHydratableInstance = $$typeof), reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), markRef(current, workInProgress), null === current && (workInProgress.flags |= 4194304), workInProgress.child;
			case 5:
				if (null === current && isHydrating) {
					if ($$typeof = props = nextHydratableInstance) props = canHydrateInstance(props, workInProgress.type, workInProgress.pendingProps, rootOrSingletonContext), null !== props ? (workInProgress.stateNode = props, hydrationParentFiber = workInProgress, nextHydratableInstance = getNextHydratable(props.firstChild), rootOrSingletonContext = !1, $$typeof = !0) : $$typeof = !1;
					$$typeof || throwOnHydrationMismatch(workInProgress);
				}
				pushHostContext(workInProgress);
				$$typeof = workInProgress.type;
				prevState = workInProgress.pendingProps;
				nextState = null !== current ? current.memoizedProps : null;
				props = prevState.children;
				shouldSetTextContent($$typeof, prevState) ? props = null : null !== nextState && shouldSetTextContent($$typeof, nextState) && (workInProgress.flags |= 32);
				null !== workInProgress.memoizedState && ($$typeof = renderWithHooks(current, workInProgress, TransitionAwareHostComponent, null, null, renderLanes), HostTransitionContext._currentValue = $$typeof);
				markRef(current, workInProgress);
				reconcileChildren(current, workInProgress, props, renderLanes);
				return workInProgress.child;
			case 6:
				if (null === current && isHydrating) {
					if (current = renderLanes = nextHydratableInstance) renderLanes = canHydrateTextInstance(renderLanes, workInProgress.pendingProps, rootOrSingletonContext), null !== renderLanes ? (workInProgress.stateNode = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null, current = !0) : current = !1;
					current || throwOnHydrationMismatch(workInProgress);
				}
				return null;
			case 13: return updateSuspenseComponent(current, workInProgress, renderLanes);
			case 4: return pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo), props = workInProgress.pendingProps, null === current ? workInProgress.child = reconcileChildFibers(workInProgress, null, props, renderLanes) : reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
			case 11: return updateForwardRef(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 7: return props = workInProgress.pendingProps, markRef(current, workInProgress), reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
			case 8: return reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
			case 12: return reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
			case 10: return updateContextProvider(current, workInProgress, renderLanes);
			case 9: return $$typeof = workInProgress.type._context, props = workInProgress.pendingProps.children, prepareToReadContext(workInProgress), $$typeof = readContext($$typeof), props = props($$typeof), workInProgress.flags |= 1, reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
			case 14: return updateMemoComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 15: return updateSimpleMemoComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 19: return updateSuspenseListComponent(current, workInProgress, renderLanes);
			case 31: return updateActivityComponent(current, workInProgress, renderLanes);
			case 22: return updateOffscreenComponent(current, workInProgress, renderLanes, workInProgress.pendingProps);
			case 24: return prepareToReadContext(workInProgress), props = readContext(CacheContext), null === current ? ($$typeof = peekCacheFromPool(), null === $$typeof && ($$typeof = workInProgressRoot, prevState = createCache(), $$typeof.pooledCache = prevState, prevState.refCount++, null !== prevState && ($$typeof.pooledCacheLanes |= renderLanes), $$typeof = prevState), workInProgress.memoizedState = {
				parent: props,
				cache: $$typeof
			}, initializeUpdateQueue(workInProgress), pushProvider(workInProgress, CacheContext, $$typeof)) : (0 !== (current.lanes & renderLanes) && (cloneUpdateQueue(current, workInProgress), processUpdateQueue(workInProgress, null, null, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction()), $$typeof = current.memoizedState, prevState = workInProgress.memoizedState, $$typeof.parent !== props ? ($$typeof = {
				parent: props,
				cache: props
			}, workInProgress.memoizedState = $$typeof, 0 === workInProgress.lanes && (workInProgress.memoizedState = workInProgress.updateQueue.baseState = $$typeof), pushProvider(workInProgress, CacheContext, props)) : (props = prevState.cache, pushProvider(workInProgress, CacheContext, props), props !== $$typeof.cache && propagateContextChanges(workInProgress, [CacheContext], renderLanes, !0))), reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
			case 30: return null === workInProgress.stateNode && (workInProgress.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), props = workInProgress.pendingProps, null != props.name && "auto" !== props.name ? workInProgress.flags |= null === current ? 18882560 : 18874368 : isHydrating && pushMaterializedTreeId(workInProgress), null !== current && current.memoizedProps.name !== props.name ? workInProgress.flags |= 4194816 : markRef(current, workInProgress), reconcileChildren(current, workInProgress, props.children, renderLanes), workInProgress.child;
			case 29: throw workInProgress.pendingProps;
		}
		throw Error(formatProdErrorMessage(156, workInProgress.tag));
	}
	function markUpdate(workInProgress) {
		workInProgress.flags |= 4;
	}
	function preloadInstanceAndSuspendIfNeeded(workInProgress, type, oldProps, newProps, renderLanes) {
		var JSCompiler_temp;
		if (JSCompiler_temp = 0 !== (workInProgress.mode & 32)) JSCompiler_temp = null === oldProps ? maySuspendCommit(type, newProps) : maySuspendCommit(type, newProps) && (newProps.src !== oldProps.src || newProps.srcSet !== oldProps.srcSet);
		if (JSCompiler_temp) {
			if (workInProgress.flags |= 16777216, (renderLanes & 335544128) === renderLanes) if (workInProgress.stateNode.complete) workInProgress.flags |= 8192;
			else if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
			else throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
		} else workInProgress.flags &= -16777217;
	}
	function preloadResourceAndSuspendIfNeeded(workInProgress, resource) {
		if ("stylesheet" !== resource.type || 0 !== (resource.state.loading & 4)) workInProgress.flags &= -16777217;
		else if (workInProgress.flags |= 16777216, !preloadResource(resource)) if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
		else throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
	}
	function scheduleRetryEffect(workInProgress, retryQueue) {
		null !== retryQueue && (workInProgress.flags |= 4);
		workInProgress.flags & 16384 && (retryQueue = 22 !== workInProgress.tag ? claimNextRetryLane() : 536870912, workInProgress.lanes |= retryQueue, workInProgressSuspendedRetryLanes |= retryQueue);
	}
	function cutOffTailIfNeeded(renderState, hasRenderedATailFallback) {
		if (!isHydrating) switch (renderState.tailMode) {
			case "visible": break;
			case "collapsed":
				for (var tailNode = renderState.tail, lastTailNode = null; null !== tailNode;) null !== tailNode.alternate && (lastTailNode = tailNode), tailNode = tailNode.sibling;
				null === lastTailNode ? hasRenderedATailFallback || null === renderState.tail ? renderState.tail = null : renderState.tail.sibling = null : lastTailNode.sibling = null;
				break;
			default:
				hasRenderedATailFallback = renderState.tail;
				for (tailNode = null; null !== hasRenderedATailFallback;) null !== hasRenderedATailFallback.alternate && (tailNode = hasRenderedATailFallback), hasRenderedATailFallback = hasRenderedATailFallback.sibling;
				null === tailNode ? renderState.tail = null : tailNode.sibling = null;
		}
	}
	function bubbleProperties(completedWork) {
		var didBailout = null !== completedWork.alternate && completedWork.alternate.child === completedWork.child, newChildLanes = 0, subtreeFlags = 0;
		if (didBailout) for (var child$113 = completedWork.child; null !== child$113;) newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags & 0x47f00000, subtreeFlags |= child$113.flags & 0x47f00000, child$113.return = completedWork, child$113 = child$113.sibling;
		else for (child$113 = completedWork.child; null !== child$113;) newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags, subtreeFlags |= child$113.flags, child$113.return = completedWork, child$113 = child$113.sibling;
		completedWork.subtreeFlags |= subtreeFlags;
		completedWork.childLanes = newChildLanes;
		return didBailout;
	}
	function completeWork(current, workInProgress, renderLanes) {
		var newProps = workInProgress.pendingProps;
		popTreeContext(workInProgress);
		switch (workInProgress.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14: return bubbleProperties(workInProgress), null;
			case 1: return bubbleProperties(workInProgress), null;
			case 3:
				renderLanes = workInProgress.stateNode;
				newProps = null;
				null !== current && (newProps = current.memoizedState.cache);
				workInProgress.memoizedState.cache !== newProps && (workInProgress.flags |= 2048);
				popProvider(CacheContext);
				popHostContainer();
				renderLanes.pendingContext && (renderLanes.context = renderLanes.pendingContext, renderLanes.pendingContext = null);
				if (null === current || null === current.child) popHydrationState(workInProgress) ? markUpdate(workInProgress) : null === current || current.memoizedState.isDehydrated && 0 === (workInProgress.flags & 256) || (workInProgress.flags |= 1024, upgradeHydrationErrorsToRecoverable());
				bubbleProperties(workInProgress);
				return null;
			case 26:
				var type = workInProgress.type, nextResource = workInProgress.memoizedState;
				null === current ? (markUpdate(workInProgress), null !== nextResource ? (bubbleProperties(workInProgress), preloadResourceAndSuspendIfNeeded(workInProgress, nextResource)) : (bubbleProperties(workInProgress), preloadInstanceAndSuspendIfNeeded(workInProgress, type, null, newProps, renderLanes))) : nextResource ? nextResource !== current.memoizedState ? (markUpdate(workInProgress), bubbleProperties(workInProgress), preloadResourceAndSuspendIfNeeded(workInProgress, nextResource)) : (bubbleProperties(workInProgress), workInProgress.flags &= -16777217) : (current = current.memoizedProps, current !== newProps && markUpdate(workInProgress), bubbleProperties(workInProgress), preloadInstanceAndSuspendIfNeeded(workInProgress, type, current, newProps, renderLanes));
				return null;
			case 27:
				popHostContext(workInProgress);
				renderLanes = rootInstanceStackCursor.current;
				type = workInProgress.type;
				if (null !== current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
				else {
					if (!newProps) {
						if (null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
						bubbleProperties(workInProgress);
						workInProgress.subtreeFlags &= -33554433;
						return null;
					}
					current = contextStackCursor.current;
					popHydrationState(workInProgress) ? prepareToHydrateHostInstance(workInProgress, current) : (current = resolveSingletonInstance(type, newProps, renderLanes), workInProgress.stateNode = current, markUpdate(workInProgress));
				}
				bubbleProperties(workInProgress);
				workInProgress.subtreeFlags &= -33554433;
				return null;
			case 5:
				popHostContext(workInProgress);
				type = workInProgress.type;
				if (null !== current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
				else {
					if (!newProps) {
						if (null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
						bubbleProperties(workInProgress);
						workInProgress.subtreeFlags &= -33554433;
						return null;
					}
					nextResource = contextStackCursor.current;
					if (popHydrationState(workInProgress)) prepareToHydrateHostInstance(workInProgress, nextResource);
					else {
						var ownerDocument = getOwnerDocumentFromRootContainer(rootInstanceStackCursor.current);
						switch (nextResource) {
							case 1:
								nextResource = ownerDocument.createElementNS("http://www.w3.org/2000/svg", type);
								break;
							case 2:
								nextResource = ownerDocument.createElementNS("http://www.w3.org/1998/Math/MathML", type);
								break;
							default: switch (type) {
								case "svg":
									nextResource = ownerDocument.createElementNS("http://www.w3.org/2000/svg", type);
									break;
								case "math":
									nextResource = ownerDocument.createElementNS("http://www.w3.org/1998/Math/MathML", type);
									break;
								case "script":
									nextResource = ownerDocument.createElement("div");
									nextResource.innerHTML = "<script><\/script>";
									nextResource = nextResource.removeChild(nextResource.firstChild);
									break;
								case "select":
									nextResource = "string" === typeof newProps.is ? ownerDocument.createElement("select", { is: newProps.is }) : ownerDocument.createElement("select");
									newProps.multiple ? nextResource.multiple = !0 : newProps.size && (nextResource.size = newProps.size);
									break;
								default: nextResource = "string" === typeof newProps.is ? ownerDocument.createElement(type, { is: newProps.is }) : ownerDocument.createElement(type);
							}
						}
						nextResource[internalInstanceKey] = workInProgress;
						nextResource[internalPropsKey] = newProps;
						a: for (ownerDocument = workInProgress.child; null !== ownerDocument;) {
							if (5 === ownerDocument.tag || 6 === ownerDocument.tag) nextResource.appendChild(ownerDocument.stateNode);
							else if (4 !== ownerDocument.tag && 27 !== ownerDocument.tag && null !== ownerDocument.child) {
								ownerDocument.child.return = ownerDocument;
								ownerDocument = ownerDocument.child;
								continue;
							}
							if (ownerDocument === workInProgress) break a;
							for (; null === ownerDocument.sibling;) {
								if (null === ownerDocument.return || ownerDocument.return === workInProgress) break a;
								ownerDocument = ownerDocument.return;
							}
							ownerDocument.sibling.return = ownerDocument.return;
							ownerDocument = ownerDocument.sibling;
						}
						workInProgress.stateNode = nextResource;
						a: switch (setInitialProperties(nextResource, type, newProps), type) {
							case "button":
							case "input":
							case "select":
							case "textarea":
								newProps = !!newProps.autoFocus;
								break a;
							case "img":
								newProps = !0;
								break a;
							default: newProps = !1;
						}
						newProps && markUpdate(workInProgress);
					}
				}
				bubbleProperties(workInProgress);
				workInProgress.subtreeFlags &= -33554433;
				preloadInstanceAndSuspendIfNeeded(workInProgress, workInProgress.type, null === current ? null : current.memoizedProps, workInProgress.pendingProps, renderLanes);
				return null;
			case 6:
				if (current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
				else {
					if ("string" !== typeof newProps && null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
					current = rootInstanceStackCursor.current;
					if (popHydrationState(workInProgress)) {
						current = workInProgress.stateNode;
						renderLanes = workInProgress.memoizedProps;
						newProps = null;
						type = hydrationParentFiber;
						if (null !== type) switch (type.tag) {
							case 27:
							case 5: newProps = type.memoizedProps;
						}
						current[internalInstanceKey] = workInProgress;
						current = current.nodeValue === renderLanes || null !== newProps && !0 === newProps.suppressHydrationWarning || checkForUnmatchedText(current.nodeValue, renderLanes) ? !0 : !1;
						current || throwOnHydrationMismatch(workInProgress, !0);
					} else current = getOwnerDocumentFromRootContainer(current).createTextNode(newProps), current[internalInstanceKey] = workInProgress, workInProgress.stateNode = current;
				}
				bubbleProperties(workInProgress);
				return null;
			case 31:
				renderLanes = workInProgress.memoizedState;
				if (null === current || null !== current.memoizedState) {
					newProps = popHydrationState(workInProgress);
					if (null !== renderLanes) {
						if (null === current) {
							if (!newProps) throw Error(formatProdErrorMessage(318));
							current = workInProgress.memoizedState;
							current = null !== current ? current.dehydrated : null;
							if (!current) throw Error(formatProdErrorMessage(557));
							current[internalInstanceKey] = workInProgress;
						} else resetHydrationState(), 0 === (workInProgress.flags & 128) && (workInProgress.memoizedState = null), workInProgress.flags |= 4;
						bubbleProperties(workInProgress);
						current = !1;
					} else renderLanes = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = renderLanes), current = !0;
					if (!current) {
						if (workInProgress.flags & 256) return popSuspenseHandler(workInProgress), workInProgress;
						popSuspenseHandler(workInProgress);
						return null;
					}
					if (0 !== (workInProgress.flags & 128)) throw Error(formatProdErrorMessage(558));
				}
				bubbleProperties(workInProgress);
				return null;
			case 13:
				newProps = workInProgress.memoizedState;
				if (null === current || null !== current.memoizedState && null !== current.memoizedState.dehydrated) {
					type = popHydrationState(workInProgress);
					if (null !== newProps && null !== newProps.dehydrated) {
						if (null === current) {
							if (!type) throw Error(formatProdErrorMessage(318));
							type = workInProgress.memoizedState;
							type = null !== type ? type.dehydrated : null;
							if (!type) throw Error(formatProdErrorMessage(317));
							type[internalInstanceKey] = workInProgress;
						} else resetHydrationState(), 0 === (workInProgress.flags & 128) && (workInProgress.memoizedState = null), workInProgress.flags |= 4;
						bubbleProperties(workInProgress);
						type = !1;
					} else type = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = type), type = !0;
					if (!type) {
						if (workInProgress.flags & 256) return popSuspenseHandler(workInProgress), workInProgress;
						popSuspenseHandler(workInProgress);
						return null;
					}
				}
				popSuspenseHandler(workInProgress);
				if (0 !== (workInProgress.flags & 128)) return workInProgress.lanes = renderLanes, workInProgress;
				renderLanes = null !== newProps;
				current = null !== current && null !== current.memoizedState;
				renderLanes && (newProps = workInProgress.child, type = null, null !== newProps.alternate && null !== newProps.alternate.memoizedState && null !== newProps.alternate.memoizedState.cachePool && (type = newProps.alternate.memoizedState.cachePool.pool), nextResource = null, null !== newProps.memoizedState && null !== newProps.memoizedState.cachePool && (nextResource = newProps.memoizedState.cachePool.pool), nextResource !== type && (newProps.flags |= 2048));
				renderLanes !== current && renderLanes && (workInProgress.child.flags |= 8192);
				scheduleRetryEffect(workInProgress, workInProgress.updateQueue);
				bubbleProperties(workInProgress);
				return null;
			case 4: return popHostContainer(), null === current && listenToAllSupportedEvents(workInProgress.stateNode.containerInfo), workInProgress.flags |= 67108864, bubbleProperties(workInProgress), null;
			case 10: return popProvider(workInProgress.type), bubbleProperties(workInProgress), null;
			case 19:
				popSuspenseListContext(workInProgress);
				newProps = workInProgress.memoizedState;
				if (null === newProps) return bubbleProperties(workInProgress), null;
				type = 0 !== (workInProgress.flags & 128);
				nextResource = newProps.rendering;
				if (null === nextResource) if (type) cutOffTailIfNeeded(newProps, !1);
				else {
					if (0 !== workInProgressRootExitStatus || null !== current && 0 !== (current.flags & 128)) for (current = workInProgress.child; null !== current;) {
						nextResource = findFirstSuspended(current);
						if (null !== nextResource) {
							workInProgress.flags |= 128;
							cutOffTailIfNeeded(newProps, !1);
							current = nextResource.updateQueue;
							workInProgress.updateQueue = current;
							scheduleRetryEffect(workInProgress, current);
							workInProgress.subtreeFlags = 0;
							current = renderLanes;
							for (renderLanes = workInProgress.child; null !== renderLanes;) resetWorkInProgress(renderLanes, current), renderLanes = renderLanes.sibling;
							pushSuspenseListContext(workInProgress, suspenseStackCursor.current & 1 | 2);
							isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount);
							return workInProgress.child;
						}
						current = current.sibling;
					}
					null !== newProps.tail && now() > workInProgressRootRenderTargetTime && (workInProgress.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress.lanes = 4194304);
				}
				else {
					if (!type) if (current = findFirstSuspended(nextResource), null !== current) {
						if (workInProgress.flags |= 128, type = !0, current = current.updateQueue, workInProgress.updateQueue = current, scheduleRetryEffect(workInProgress, current), cutOffTailIfNeeded(newProps, !0), null === newProps.tail && "collapsed" !== newProps.tailMode && "visible" !== newProps.tailMode && !nextResource.alternate && !isHydrating) return bubbleProperties(workInProgress), null;
					} else 2 * now() - newProps.renderingStartTime > workInProgressRootRenderTargetTime && 536870912 !== renderLanes && (workInProgress.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress.lanes = 4194304);
					newProps.isBackwards ? (nextResource.sibling = workInProgress.child, workInProgress.child = nextResource) : (current = newProps.last, null !== current ? current.sibling = nextResource : workInProgress.child = nextResource, newProps.last = nextResource);
				}
				if (null !== newProps.tail) {
					current = newProps.tail;
					a: {
						for (renderLanes = current; null !== renderLanes;) {
							if (null !== renderLanes.alternate) {
								renderLanes = !1;
								break a;
							}
							renderLanes = renderLanes.sibling;
						}
						renderLanes = !0;
					}
					newProps.rendering = current;
					newProps.tail = current.sibling;
					newProps.renderingStartTime = now();
					current.sibling = null;
					nextResource = suspenseStackCursor.current;
					nextResource = type ? nextResource & 1 | 2 : nextResource & 1;
					"visible" === newProps.tailMode || "collapsed" === newProps.tailMode || !renderLanes || isHydrating ? pushSuspenseListContext(workInProgress, nextResource) : (renderLanes = nextResource, push(suspenseHandlerStackCursor, workInProgress), push(suspenseStackCursor, renderLanes), null === shellBoundary && (shellBoundary = workInProgress));
					isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount);
					return current;
				}
				bubbleProperties(workInProgress);
				return null;
			case 22:
			case 23: return popSuspenseHandler(workInProgress), popHiddenContext(), newProps = null !== workInProgress.memoizedState, null !== current ? null !== current.memoizedState !== newProps && (workInProgress.flags |= 8192) : newProps && (workInProgress.flags |= 8192), newProps ? 0 !== (renderLanes & 536870912) && 0 === (workInProgress.flags & 128) && (bubbleProperties(workInProgress), workInProgress.subtreeFlags & 6 && (workInProgress.flags |= 8192)) : bubbleProperties(workInProgress), renderLanes = workInProgress.updateQueue, null !== renderLanes && scheduleRetryEffect(workInProgress, renderLanes.retryQueue), renderLanes = null, null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (renderLanes = current.memoizedState.cachePool.pool), newProps = null, null !== workInProgress.memoizedState && null !== workInProgress.memoizedState.cachePool && (newProps = workInProgress.memoizedState.cachePool.pool), newProps !== renderLanes && (workInProgress.flags |= 2048), null !== current && pop(resumedCache), null;
			case 24: return renderLanes = null, null !== current && (renderLanes = current.memoizedState.cache), workInProgress.memoizedState.cache !== renderLanes && (workInProgress.flags |= 2048), popProvider(CacheContext), bubbleProperties(workInProgress), null;
			case 25: return null;
			case 30: return workInProgress.flags |= 33554432, bubbleProperties(workInProgress), null;
		}
		throw Error(formatProdErrorMessage(156, workInProgress.tag));
	}
	function unwindWork(current, workInProgress) {
		popTreeContext(workInProgress);
		switch (workInProgress.tag) {
			case 1: return current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 3: return popProvider(CacheContext), popHostContainer(), current = workInProgress.flags, 0 !== (current & 65536) && 0 === (current & 128) ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 26:
			case 27:
			case 5: return popHostContext(workInProgress), null;
			case 31:
				if (null !== workInProgress.memoizedState) {
					popSuspenseHandler(workInProgress);
					if (null === workInProgress.alternate) throw Error(formatProdErrorMessage(340));
					resetHydrationState();
				}
				current = workInProgress.flags;
				return current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 13:
				popSuspenseHandler(workInProgress);
				current = workInProgress.memoizedState;
				if (null !== current && null !== current.dehydrated) {
					if (null === workInProgress.alternate) throw Error(formatProdErrorMessage(340));
					resetHydrationState();
				}
				current = workInProgress.flags;
				return current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 19: return popSuspenseListContext(workInProgress), current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, current = workInProgress.memoizedState, null !== current && (current.rendering = null, current.tail = null), workInProgress.flags |= 4, workInProgress) : null;
			case 4: return popHostContainer(), null;
			case 10: return popProvider(workInProgress.type), null;
			case 22:
			case 23: return popSuspenseHandler(workInProgress), popHiddenContext(), null !== current && pop(resumedCache), current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 24: return popProvider(CacheContext), null;
			case 25: return null;
			default: return null;
		}
	}
	function unwindInterruptedWork(current, interruptedWork) {
		popTreeContext(interruptedWork);
		switch (interruptedWork.tag) {
			case 3:
				popProvider(CacheContext);
				popHostContainer();
				break;
			case 26:
			case 27:
			case 5:
				popHostContext(interruptedWork);
				break;
			case 4:
				popHostContainer();
				break;
			case 31:
				null !== interruptedWork.memoizedState && popSuspenseHandler(interruptedWork);
				break;
			case 13:
				popSuspenseHandler(interruptedWork);
				break;
			case 19:
				popSuspenseListContext(interruptedWork);
				break;
			case 10:
				popProvider(interruptedWork.type);
				break;
			case 22:
			case 23:
				popSuspenseHandler(interruptedWork);
				popHiddenContext();
				null !== current && pop(resumedCache);
				break;
			case 24: popProvider(CacheContext);
		}
	}
	function commitHookEffectListMount(flags, finishedWork) {
		try {
			var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
			if (null !== lastEffect) {
				var firstEffect = lastEffect.next;
				updateQueue = firstEffect;
				do {
					if ((updateQueue.tag & flags) === flags) {
						lastEffect = void 0;
						var create = updateQueue.create, inst = updateQueue.inst;
						lastEffect = create();
						inst.destroy = lastEffect;
					}
					updateQueue = updateQueue.next;
				} while (updateQueue !== firstEffect);
			}
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function commitHookEffectListUnmount(flags, finishedWork, nearestMountedAncestor$jscomp$0) {
		try {
			var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
			if (null !== lastEffect) {
				var firstEffect = lastEffect.next;
				updateQueue = firstEffect;
				do {
					if ((updateQueue.tag & flags) === flags) {
						var inst = updateQueue.inst, destroy = inst.destroy;
						if (void 0 !== destroy) {
							inst.destroy = void 0;
							lastEffect = finishedWork;
							var nearestMountedAncestor = nearestMountedAncestor$jscomp$0, destroy_ = destroy;
							try {
								destroy_();
							} catch (error) {
								captureCommitPhaseError(lastEffect, nearestMountedAncestor, error);
							}
						}
					}
					updateQueue = updateQueue.next;
				} while (updateQueue !== firstEffect);
			}
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function commitClassCallbacks(finishedWork) {
		var updateQueue = finishedWork.updateQueue;
		if (null !== updateQueue) {
			var instance = finishedWork.stateNode;
			try {
				commitCallbacks(updateQueue, instance);
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
	}
	function safelyCallComponentWillUnmount(current, nearestMountedAncestor, instance) {
		instance.props = resolveClassComponentProps(current.type, current.memoizedProps);
		instance.state = current.memoizedState;
		try {
			instance.componentWillUnmount();
		} catch (error) {
			captureCommitPhaseError(current, nearestMountedAncestor, error);
		}
	}
	function safelyAttachRef(current, nearestMountedAncestor) {
		try {
			var ref = current.ref;
			if (null !== ref) {
				switch (current.tag) {
					case 26:
					case 27:
					case 5:
						var instanceToUse = current.stateNode;
						break;
					case 30:
						var instance = current.stateNode, name = getViewTransitionName(current.memoizedProps, instance);
						if (null === instance.ref || instance.ref.name !== name) instance.ref = createViewTransitionInstance(name);
						instanceToUse = instance.ref;
						break;
					case 7:
						if (null === current.stateNode) {
							var fragmentInstance = new FragmentInstance(current);
							traverseVisibleInstancesAndTextInstances(current.child, !1, addFragmentHandleToFiber, fragmentInstance, void 0, void 0);
							current.stateNode = fragmentInstance;
						}
						instanceToUse = current.stateNode;
						break;
					default: instanceToUse = current.stateNode;
				}
				"function" === typeof ref ? current.refCleanup = ref(instanceToUse) : ref.current = instanceToUse;
			}
		} catch (error) {
			captureCommitPhaseError(current, nearestMountedAncestor, error);
		}
	}
	function safelyDetachRef(current, nearestMountedAncestor) {
		var ref = current.ref, refCleanup = current.refCleanup;
		if (null !== ref) if ("function" === typeof refCleanup) try {
			refCleanup();
		} catch (error) {
			captureCommitPhaseError(current, nearestMountedAncestor, error);
		} finally {
			current.refCleanup = null, current = current.alternate, null != current && (current.refCleanup = null);
		}
		else if ("function" === typeof ref) try {
			ref(null);
		} catch (error$148) {
			captureCommitPhaseError(current, nearestMountedAncestor, error$148);
		}
		else ref.current = null;
	}
	function commitNewChildToFragmentInstances(fiber, parentFragmentInstances) {
		if ((5 === fiber.tag || 27 === fiber.tag || 6 === fiber.tag) && null === fiber.alternate && null !== parentFragmentInstances) for (var i = 0; i < parentFragmentInstances.length; i++) commitNewChildToFragmentInstance(fiber.stateNode, parentFragmentInstances[i]);
	}
	function commitFragmentInstanceInsertionEffects(fiber) {
		for (var parent = fiber.return; null !== parent;) {
			isFragmentInstanceParent(parent) && commitNewChildToFragmentInstance(fiber.stateNode, parent.stateNode);
			if (isFragmentInstanceHostBoundary(parent)) break;
			parent = parent.return;
		}
	}
	function commitFragmentInstanceDeletionEffects(fiber) {
		for (var parent = fiber.return; null !== parent;) {
			isFragmentInstanceParent(parent) && deleteChildFromFragmentInstance(fiber.stateNode, parent.stateNode);
			if (isFragmentInstanceHostBoundary(parent)) break;
			parent = parent.return;
		}
	}
	function isFragmentInstanceHostBoundary(fiber) {
		return 5 === fiber.tag || 3 === fiber.tag || 27 === fiber.tag;
	}
	function isFragmentInstanceParent(fiber) {
		return fiber && 7 === fiber.tag && null !== fiber.stateNode;
	}
	function commitHostMount(finishedWork) {
		var type = finishedWork.type, props = finishedWork.memoizedProps, instance = finishedWork.stateNode;
		try {
			a: switch (type) {
				case "button":
				case "input":
				case "select":
				case "textarea":
					props.autoFocus && instance.focus();
					break a;
				case "img": props.src ? instance.src = props.src : props.srcSet && (instance.srcset = props.srcSet);
			}
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function commitHostUpdate(finishedWork, newProps, oldProps) {
		try {
			var domElement = finishedWork.stateNode;
			updateProperties(domElement, finishedWork.type, oldProps, newProps);
			domElement[internalPropsKey] = newProps;
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function isHostParent(fiber) {
		return 5 === fiber.tag || 3 === fiber.tag || 26 === fiber.tag || 27 === fiber.tag && isSingletonScope(fiber.type) || 4 === fiber.tag;
	}
	function getHostSibling(fiber) {
		a: for (;;) {
			for (; null === fiber.sibling;) {
				if (null === fiber.return || isHostParent(fiber.return)) return null;
				fiber = fiber.return;
			}
			fiber.sibling.return = fiber.return;
			for (fiber = fiber.sibling; 5 !== fiber.tag && 6 !== fiber.tag && 18 !== fiber.tag;) {
				if (27 === fiber.tag && isSingletonScope(fiber.type)) continue a;
				if (fiber.flags & 2) continue a;
				if (null === fiber.child || 4 === fiber.tag) continue a;
				else fiber.child.return = fiber, fiber = fiber.child;
			}
			if (!(fiber.flags & 2)) return fiber.stateNode;
		}
	}
	function insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances) {
		var tag = node.tag;
		if (5 === tag || 6 === tag) tag = node.stateNode, before ? (9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent).insertBefore(tag, before) : (before = 9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent, before.appendChild(tag), parent = parent._reactRootContainer, null !== parent && void 0 !== parent || null !== before.onclick || (before.onclick = noop$1)), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = !0;
		else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode, before = null)), node = node.child, null !== node)) for (insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances), node = node.sibling; null !== node;) insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances), node = node.sibling;
	}
	function insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances) {
		var tag = node.tag;
		if (5 === tag || 6 === tag) tag = node.stateNode, before ? parent.insertBefore(tag, before) : parent.appendChild(tag), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = !0;
		else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode)), node = node.child, null !== node)) for (insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances), node = node.sibling; null !== node;) insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances), node = node.sibling;
	}
	function commitHostSingletonAcquisition(finishedWork) {
		var singleton = finishedWork.stateNode, props = finishedWork.memoizedProps;
		try {
			for (var type = finishedWork.type, attributes = singleton.attributes; attributes.length;) singleton.removeAttributeNode(attributes[0]);
			setInitialProperties(singleton, type, props);
			singleton[internalInstanceKey] = finishedWork;
			singleton[internalPropsKey] = props;
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	var shouldStartViewTransition = !1, appearingViewTransitions = null;
	function trackEnterViewTransitions(placement) {
		if (30 === placement.tag || 0 !== (placement.subtreeFlags & 33554432)) shouldStartViewTransition = !0;
	}
	var viewTransitionCancelableChildren = null;
	function pushViewTransitionCancelableScope() {
		var prevChildren = viewTransitionCancelableChildren;
		viewTransitionCancelableChildren = null;
		return prevChildren;
	}
	var viewTransitionHostInstanceIdx = 0;
	function applyViewTransitionToHostInstances(fiber, name, className, collectMeasurements, stopAtNestedViewTransitions) {
		viewTransitionHostInstanceIdx = 0;
		return applyViewTransitionToHostInstancesRecursive(fiber.child, name, className, collectMeasurements, stopAtNestedViewTransitions);
	}
	function applyViewTransitionToHostInstancesRecursive(child, name, className, collectMeasurements, stopAtNestedViewTransitions) {
		for (var inViewport = !1; null !== child;) {
			if (5 === child.tag) {
				var instance = child.stateNode;
				if (null !== collectMeasurements) {
					var measurement = measureInstance(instance);
					collectMeasurements.push(measurement);
					measurement.view && (inViewport = !0);
				} else inViewport || measureInstance(instance).view && (inViewport = !0);
				shouldStartViewTransition = !0;
				applyViewTransitionName(instance, 0 === viewTransitionHostInstanceIdx ? name : name + "_" + viewTransitionHostInstanceIdx, className);
				viewTransitionHostInstanceIdx++;
			} else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions || applyViewTransitionToHostInstancesRecursive(child.child, name, className, collectMeasurements, stopAtNestedViewTransitions) && (inViewport = !0);
			child = child.sibling;
		}
		return inViewport;
	}
	function restoreViewTransitionOnHostInstances(child, stopAtNestedViewTransitions) {
		for (; null !== child;) {
			if (5 === child.tag) restoreViewTransitionName(child.stateNode, child.memoizedProps);
			else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions || restoreViewTransitionOnHostInstances(child.child, stopAtNestedViewTransitions);
			child = child.sibling;
		}
	}
	function commitAppearingPairViewTransitions(placement) {
		if (0 !== (placement.subtreeFlags & 18874368)) for (placement = placement.child; null !== placement;) {
			if (22 !== placement.tag || null === placement.memoizedState) {
				if (commitAppearingPairViewTransitions(placement), 30 === placement.tag && 0 !== (placement.flags & 18874368) && placement.stateNode.paired) {
					var props = placement.memoizedProps;
					if (null == props.name || "auto" === props.name) throw Error(formatProdErrorMessage(544));
					var name = props.name;
					props = getViewTransitionClassName(props.default, props.share);
					"none" !== props && (applyViewTransitionToHostInstances(placement, name, props, null, !1) || restoreViewTransitionOnHostInstances(placement.child, !1));
				}
			}
			placement = placement.sibling;
		}
	}
	function commitEnterViewTransitions(placement, gesture) {
		if (30 === placement.tag) {
			var state = placement.stateNode, props = placement.memoizedProps, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, state.paired ? props.share : props.enter);
			"none" !== className ? applyViewTransitionToHostInstances(placement, name, className, null, !1) ? (commitAppearingPairViewTransitions(placement), state.paired || gesture || scheduleViewTransitionEvent(placement, props.onEnter)) : restoreViewTransitionOnHostInstances(placement.child, !1) : commitAppearingPairViewTransitions(placement);
		} else if (0 !== (placement.subtreeFlags & 33554432)) for (placement = placement.child; null !== placement;) commitEnterViewTransitions(placement, gesture), placement = placement.sibling;
		else commitAppearingPairViewTransitions(placement);
	}
	function commitDeletedPairViewTransitions(deletion) {
		if (null !== appearingViewTransitions && 0 !== appearingViewTransitions.size) {
			var pairs = appearingViewTransitions;
			if (0 !== (deletion.subtreeFlags & 18874368)) for (deletion = deletion.child; null !== deletion;) {
				if (22 !== deletion.tag || null === deletion.memoizedState) {
					if (30 === deletion.tag && 0 !== (deletion.flags & 18874368)) {
						var props = deletion.memoizedProps, name = props.name;
						if (null != name && "auto" !== name) {
							var pair = pairs.get(name);
							if (void 0 !== pair) {
								var className = getViewTransitionClassName(props.default, props.share);
								"none" !== className && (applyViewTransitionToHostInstances(deletion, name, className, null, !1) ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, scheduleViewTransitionEvent(deletion, props.onShare)) : restoreViewTransitionOnHostInstances(deletion.child, !1));
								pairs.delete(name);
								if (0 === pairs.size) break;
							}
						}
					}
					commitDeletedPairViewTransitions(deletion);
				}
				deletion = deletion.sibling;
			}
		}
	}
	function commitExitViewTransitions(deletion) {
		if (30 === deletion.tag) {
			var props = deletion.memoizedProps, name = getViewTransitionName(props, deletion.stateNode), pair = null !== appearingViewTransitions ? appearingViewTransitions.get(name) : void 0, className = getViewTransitionClassName(props.default, void 0 !== pair ? props.share : props.exit);
			"none" !== className && (applyViewTransitionToHostInstances(deletion, name, className, null, !1) ? void 0 !== pair ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, appearingViewTransitions.delete(name), scheduleViewTransitionEvent(deletion, props.onShare)) : scheduleViewTransitionEvent(deletion, props.onExit) : restoreViewTransitionOnHostInstances(deletion.child, !1));
			null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
		} else if (0 !== (deletion.subtreeFlags & 33554432)) for (deletion = deletion.child; null !== deletion;) commitExitViewTransitions(deletion), deletion = deletion.sibling;
		else null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
	}
	function commitNestedViewTransitions(changedParent) {
		for (changedParent = changedParent.child; null !== changedParent;) {
			if (30 === changedParent.tag) {
				var props = changedParent.memoizedProps, name = getViewTransitionName(props, changedParent.stateNode);
				props = getViewTransitionClassName(props.default, props.update);
				changedParent.flags &= -5;
				"none" !== props && applyViewTransitionToHostInstances(changedParent, name, props, changedParent.memoizedState = [], !1);
			} else 0 !== (changedParent.subtreeFlags & 33554432) && commitNestedViewTransitions(changedParent);
			changedParent = changedParent.sibling;
		}
	}
	function restorePairedViewTransitions(parent) {
		if (0 !== (parent.subtreeFlags & 18874368)) for (parent = parent.child; null !== parent;) {
			if (22 !== parent.tag || null === parent.memoizedState) {
				if (30 === parent.tag && 0 !== (parent.flags & 18874368)) {
					var instance = parent.stateNode;
					null !== instance.paired && (instance.paired = null, restoreViewTransitionOnHostInstances(parent.child, !1));
				}
				restorePairedViewTransitions(parent);
			}
			parent = parent.sibling;
		}
	}
	function restoreEnterOrExitViewTransitions(fiber) {
		if (30 === fiber.tag) fiber.stateNode.paired = null, restoreViewTransitionOnHostInstances(fiber.child, !1), restorePairedViewTransitions(fiber);
		else if (0 !== (fiber.subtreeFlags & 33554432)) for (fiber = fiber.child; null !== fiber;) restoreEnterOrExitViewTransitions(fiber), fiber = fiber.sibling;
		else restorePairedViewTransitions(fiber);
	}
	function restoreNestedViewTransitions(changedParent) {
		for (changedParent = changedParent.child; null !== changedParent;) 30 === changedParent.tag ? restoreViewTransitionOnHostInstances(changedParent.child, !1) : 0 !== (changedParent.subtreeFlags & 33554432) && restoreNestedViewTransitions(changedParent), changedParent = changedParent.sibling;
	}
	function measureViewTransitionHostInstancesRecursive(parentViewTransition, child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) {
		for (var inViewport = !1; null !== child;) {
			if (5 === child.tag) {
				var instance = child.stateNode;
				if (null !== previousMeasurements && viewTransitionHostInstanceIdx < previousMeasurements.length) {
					var previousMeasurement = previousMeasurements[viewTransitionHostInstanceIdx], nextMeasurement = measureInstance(instance);
					if (previousMeasurement.view || nextMeasurement.view) inViewport = !0;
					var JSCompiler_temp;
					if (JSCompiler_temp = 0 === (parentViewTransition.flags & 4)) if (nextMeasurement.clip) JSCompiler_temp = !0;
					else {
						JSCompiler_temp = previousMeasurement.rect;
						var newRect = nextMeasurement.rect;
						JSCompiler_temp = JSCompiler_temp.y !== newRect.y || JSCompiler_temp.x !== newRect.x || JSCompiler_temp.height !== newRect.height || JSCompiler_temp.width !== newRect.width;
					}
					JSCompiler_temp && (parentViewTransition.flags |= 4);
					nextMeasurement.abs ? nextMeasurement = !previousMeasurement.abs : (previousMeasurement = previousMeasurement.rect, nextMeasurement = nextMeasurement.rect, nextMeasurement = previousMeasurement.height !== nextMeasurement.height || previousMeasurement.width !== nextMeasurement.width);
					nextMeasurement && (parentViewTransition.flags |= 32);
				} else parentViewTransition.flags |= 32;
				0 !== (parentViewTransition.flags & 4) && applyViewTransitionName(instance, 0 === viewTransitionHostInstanceIdx ? newName : newName + "_" + viewTransitionHostInstanceIdx, className);
				inViewport && 0 !== (parentViewTransition.flags & 4) || (null === viewTransitionCancelableChildren && (viewTransitionCancelableChildren = []), viewTransitionCancelableChildren.push(instance, 0 === viewTransitionHostInstanceIdx ? oldName : oldName + "_" + viewTransitionHostInstanceIdx, child.memoizedProps));
				viewTransitionHostInstanceIdx++;
			} else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions ? parentViewTransition.flags |= child.flags & 32 : measureViewTransitionHostInstancesRecursive(parentViewTransition, child.child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) && (inViewport = !0);
			child = child.sibling;
		}
		return inViewport;
	}
	function measureNestedViewTransitions(changedParent, gesture) {
		for (changedParent = changedParent.child; null !== changedParent;) {
			if (30 === changedParent.tag) {
				var props = changedParent.memoizedProps, state = changedParent.stateNode, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, props.update);
				if (gesture) {
					state = state.clones;
					var previousMeasurements = null === state ? null : state.map(measureClonedInstance);
				} else previousMeasurements = changedParent.memoizedState, changedParent.memoizedState = null;
				state = changedParent;
				var child = changedParent.child;
				viewTransitionHostInstanceIdx = 0;
				name = measureViewTransitionHostInstancesRecursive(state, child, name, name, className, previousMeasurements, !1);
				0 !== (changedParent.flags & 4) && name && (gesture || scheduleViewTransitionEvent(changedParent, props.onUpdate));
			} else 0 !== (changedParent.subtreeFlags & 33554432) && measureNestedViewTransitions(changedParent, gesture);
			changedParent = changedParent.sibling;
		}
	}
	var offscreenSubtreeIsHidden = !1, offscreenSubtreeWasHidden = !1, offscreenDirectParentIsHidden = !1, needsFormReset = !1, PossiblyWeakSet = "function" === typeof WeakSet ? WeakSet : Set, nextEffect = null, viewTransitionContextChanged = !1, inUpdateViewTransition = !1, rootViewTransitionAffected = !1, rootViewTransitionNameCanceled = !1;
	function commitBeforeMutationEffects(root, firstChild, committedLanes) {
		root = root.containerInfo;
		eventsEnabled = _enabled;
		root = getActiveElementDeep(root);
		if (hasSelectionCapabilities(root)) {
			if ("selectionStart" in root) var JSCompiler_temp = {
				start: root.selectionStart,
				end: root.selectionEnd
			};
			else a: {
				JSCompiler_temp = (JSCompiler_temp = root.ownerDocument) && JSCompiler_temp.defaultView || window;
				var selection = JSCompiler_temp.getSelection && JSCompiler_temp.getSelection();
				if (selection && 0 !== selection.rangeCount) {
					JSCompiler_temp = selection.anchorNode;
					var anchorOffset = selection.anchorOffset, focusNode = selection.focusNode;
					selection = selection.focusOffset;
					try {
						JSCompiler_temp.nodeType, focusNode.nodeType;
					} catch (e$21) {
						JSCompiler_temp = null;
						break a;
					}
					var length = 0, start = -1, end = -1, indexWithinAnchor = 0, indexWithinFocus = 0, node = root, parentNode = null;
					b: for (;;) {
						for (var next;;) {
							node !== JSCompiler_temp || 0 !== anchorOffset && 3 !== node.nodeType || (start = length + anchorOffset);
							node !== focusNode || 0 !== selection && 3 !== node.nodeType || (end = length + selection);
							3 === node.nodeType && (length += node.nodeValue.length);
							if (null === (next = node.firstChild)) break;
							parentNode = node;
							node = next;
						}
						for (;;) {
							if (node === root) break b;
							parentNode === JSCompiler_temp && ++indexWithinAnchor === anchorOffset && (start = length);
							parentNode === focusNode && ++indexWithinFocus === selection && (end = length);
							if (null !== (next = node.nextSibling)) break;
							node = parentNode;
							parentNode = node.parentNode;
						}
						node = next;
					}
					JSCompiler_temp = -1 === start || -1 === end ? null : {
						start,
						end
					};
				} else JSCompiler_temp = null;
			}
			JSCompiler_temp = JSCompiler_temp || {
				start: 0,
				end: 0
			};
		} else JSCompiler_temp = null;
		selectionInformation = {
			focusedElem: root,
			selectionRange: JSCompiler_temp
		};
		_enabled = !1;
		committedLanes = (committedLanes & 335544064) === committedLanes;
		nextEffect = firstChild;
		for (firstChild = committedLanes ? 9270 : 1024; null !== nextEffect;) {
			root = nextEffect;
			if (committedLanes && (JSCompiler_temp = root.deletions, null !== JSCompiler_temp)) for (anchorOffset = 0; anchorOffset < JSCompiler_temp.length; anchorOffset++) committedLanes && commitExitViewTransitions(JSCompiler_temp[anchorOffset]);
			if (null === root.alternate && 0 !== (root.flags & 2)) committedLanes && trackEnterViewTransitions(root), commitBeforeMutationEffects_complete(committedLanes);
			else {
				if (22 === root.tag) {
					if (JSCompiler_temp = root.alternate, null !== root.memoizedState) {
						null !== JSCompiler_temp && null === JSCompiler_temp.memoizedState && committedLanes && commitExitViewTransitions(JSCompiler_temp);
						commitBeforeMutationEffects_complete(committedLanes);
						continue;
					} else if (null !== JSCompiler_temp && null !== JSCompiler_temp.memoizedState) {
						committedLanes && trackEnterViewTransitions(root);
						commitBeforeMutationEffects_complete(committedLanes);
						continue;
					}
				}
				JSCompiler_temp = root.child;
				0 !== (root.subtreeFlags & firstChild) && null !== JSCompiler_temp ? (JSCompiler_temp.return = root, nextEffect = JSCompiler_temp) : (committedLanes && commitNestedViewTransitions(root), commitBeforeMutationEffects_complete(committedLanes));
			}
		}
		appearingViewTransitions = null;
	}
	function commitBeforeMutationEffects_complete(isViewTransitionEligible$jscomp$0) {
		for (; null !== nextEffect;) {
			var fiber = nextEffect, isViewTransitionEligible = isViewTransitionEligible$jscomp$0, current = fiber.alternate, flags = fiber.flags;
			switch (fiber.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (0 !== (flags & 1024) && null !== current) {
						isViewTransitionEligible = void 0;
						flags = current.memoizedProps;
						current = current.memoizedState;
						var instance = fiber.stateNode;
						try {
							var resolvedPrevProps = resolveClassComponentProps(fiber.type, flags);
							isViewTransitionEligible = instance.getSnapshotBeforeUpdate(resolvedPrevProps, current);
							instance.__reactInternalSnapshotBeforeUpdate = isViewTransitionEligible;
						} catch (error) {
							captureCommitPhaseError(fiber, fiber.return, error);
						}
					}
					break;
				case 3:
					if (0 !== (flags & 1024)) {
						if (current = fiber.stateNode.containerInfo, isViewTransitionEligible = current.nodeType, 9 === isViewTransitionEligible) clearContainerSparingly(current);
						else if (1 === isViewTransitionEligible) switch (current.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								clearContainerSparingly(current);
								break;
							default: current.textContent = "";
						}
					}
					break;
				case 5:
				case 26:
				case 27:
				case 6:
				case 4:
				case 17: break;
				case 30:
					isViewTransitionEligible && null !== current && (isViewTransitionEligible = getViewTransitionName(current.memoizedProps, current.stateNode), flags = fiber.memoizedProps, flags = getViewTransitionClassName(flags.default, flags.update), "none" !== flags && applyViewTransitionToHostInstances(current, isViewTransitionEligible, flags, current.memoizedState = [], !0));
					break;
				default: if (0 !== (flags & 1024)) throw Error(formatProdErrorMessage(163));
			}
			current = fiber.sibling;
			if (null !== current) {
				current.return = fiber.return;
				nextEffect = current;
				break;
			}
			nextEffect = fiber.return;
		}
	}
	function commitLayoutEffectOnFiber(finishedRoot, current, finishedWork) {
		var flags = finishedWork.flags;
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 15:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 4 && commitHookEffectListMount(5, finishedWork);
				break;
			case 1:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				if (flags & 4) if (finishedRoot = finishedWork.stateNode, null === current) try {
					finishedRoot.componentDidMount();
				} catch (error) {
					captureCommitPhaseError(finishedWork, finishedWork.return, error);
				}
				else {
					var prevProps = resolveClassComponentProps(finishedWork.type, current.memoizedProps);
					current = current.memoizedState;
					try {
						finishedRoot.componentDidUpdate(prevProps, current, finishedRoot.__reactInternalSnapshotBeforeUpdate);
					} catch (error$146) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error$146);
					}
				}
				flags & 64 && commitClassCallbacks(finishedWork);
				flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				break;
			case 3:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				if (flags & 64 && (finishedRoot = finishedWork.updateQueue, null !== finishedRoot)) {
					current = null;
					if (null !== finishedWork.child) switch (finishedWork.child.tag) {
						case 27:
						case 5:
							current = finishedWork.child.stateNode;
							break;
						case 1: current = finishedWork.child.stateNode;
					}
					try {
						commitCallbacks(finishedRoot, current);
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				}
				break;
			case 27: null === current && flags & 4 && commitHostSingletonAcquisition(finishedWork);
			case 26:
			case 5:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				null === current && flags & 4 && commitHostMount(finishedWork);
				flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				break;
			case 12:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				break;
			case 31:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
				break;
			case 13:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
				flags & 64 && (finishedRoot = finishedWork.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot && (finishedWork = retryDehydratedSuspenseBoundary.bind(null, finishedWork), registerSuspenseInstanceRetry(finishedRoot, finishedWork))));
				break;
			case 22:
				flags = null !== finishedWork.memoizedState || offscreenSubtreeIsHidden;
				if (!flags) {
					var newOffscreenSubtreeWasHidden = null !== current && null !== current.memoizedState || offscreenSubtreeWasHidden;
					current = offscreenSubtreeIsHidden;
					prevProps = offscreenSubtreeWasHidden;
					offscreenSubtreeIsHidden = flags;
					(offscreenSubtreeWasHidden = newOffscreenSubtreeWasHidden) && !prevProps ? (flags = 2, 0 !== (finishedWork.subtreeFlags & 8772) && (flags |= 1), recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, flags)) : recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
					offscreenSubtreeIsHidden = current;
					offscreenSubtreeWasHidden = prevProps;
				}
				break;
			case 30:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				break;
			case 7: flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
			default: recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
		}
	}
	function hideOrUnhideAllChildren(parentFiber, isHidden) {
		for (parentFiber = parentFiber.child; null !== parentFiber;) hideOrUnhideAllChildrenOnFiber(parentFiber, isHidden), parentFiber = parentFiber.sibling;
	}
	function hideOrUnhideAllChildrenOnFiber(fiber, isHidden) {
		switch (fiber.tag) {
			case 5:
			case 26:
				try {
					var instance = fiber.stateNode;
					if (isHidden) {
						var style = instance.style;
						"function" === typeof style.setProperty ? style.setProperty("display", "none", "important") : style.display = "none";
					} else {
						var instance$jscomp$0 = fiber.stateNode, styleProp = fiber.memoizedProps.style, display = void 0 !== styleProp && null !== styleProp && styleProp.hasOwnProperty("display") ? styleProp.display : null;
						instance$jscomp$0.style.display = null == display || "boolean" === typeof display ? "" : ("" + display).trim();
					}
				} catch (error) {
					captureCommitPhaseError(fiber, fiber.return, error);
				}
				hideOrUnhideNearestPortals(fiber, isHidden);
				break;
			case 6:
				try {
					fiber.stateNode.nodeValue = isHidden ? "" : fiber.memoizedProps, viewTransitionMutationContext = !0;
				} catch (error) {
					captureCommitPhaseError(fiber, fiber.return, error);
				}
				break;
			case 18:
				try {
					var instance$jscomp$1 = fiber.stateNode;
					isHidden ? hideOrUnhideDehydratedBoundary(instance$jscomp$1, !0) : hideOrUnhideDehydratedBoundary(fiber.stateNode, !1);
				} catch (error) {
					captureCommitPhaseError(fiber, fiber.return, error);
				}
				break;
			case 22:
			case 23:
				null === fiber.memoizedState && hideOrUnhideAllChildren(fiber, isHidden);
				break;
			default: hideOrUnhideAllChildren(fiber, isHidden);
		}
	}
	function hideOrUnhideNearestPortals(parentFiber, isHidden$jscomp$0) {
		if (parentFiber.subtreeFlags & 67108864) for (parentFiber = parentFiber.child; null !== parentFiber;) {
			a: {
				var fiber = parentFiber, isHidden = isHidden$jscomp$0;
				switch (fiber.tag) {
					case 4:
						hideOrUnhideAllChildrenOnFiber(fiber, isHidden);
						break a;
					case 22:
						null === fiber.memoizedState && hideOrUnhideNearestPortals(fiber, isHidden);
						break a;
					default: hideOrUnhideNearestPortals(fiber, isHidden);
				}
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function detachFiberAfterEffects(fiber) {
		var alternate = fiber.alternate;
		null !== alternate && (fiber.alternate = null, detachFiberAfterEffects(alternate));
		fiber.child = null;
		fiber.deletions = null;
		fiber.sibling = null;
		5 === fiber.tag && (alternate = fiber.stateNode, null !== alternate && detachDeletedInstance(alternate));
		fiber.stateNode = null;
		fiber.return = null;
		fiber.dependencies = null;
		fiber.memoizedProps = null;
		fiber.memoizedState = null;
		fiber.pendingProps = null;
		fiber.stateNode = null;
		fiber.updateQueue = null;
	}
	var hostParent = null, hostParentIsContainer = !1;
	function recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, parent) {
		for (parent = parent.child; null !== parent;) commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, parent), parent = parent.sibling;
	}
	function commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, deletedFiber) {
		if (injectedHook && "function" === typeof injectedHook.onCommitFiberUnmount) try {
			injectedHook.onCommitFiberUnmount(rendererID, deletedFiber);
		} catch (err) {}
		switch (deletedFiber.tag) {
			case 26:
				offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				deletedFiber.memoizedState ? deletedFiber.memoizedState.count-- : deletedFiber.stateNode && !offscreenSubtreeWasHidden && (deletedFiber = deletedFiber.stateNode, deletedFiber.parentNode.removeChild(deletedFiber));
				break;
			case 27:
				offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
				commitFragmentInstanceDeletionEffects(deletedFiber);
				var prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer;
				isSingletonScope(deletedFiber.type) && (hostParent = deletedFiber.stateNode, hostParentIsContainer = !1);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				releaseSingletonInstance(deletedFiber.stateNode, deletedFiber.type, deletedFiber.memoizedProps);
				hostParent = prevHostParent;
				hostParentIsContainer = prevHostParentIsContainer;
				break;
			case 5: offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor), commitFragmentInstanceDeletionEffects(deletedFiber);
			case 6:
				6 === deletedFiber.tag && commitFragmentInstanceDeletionEffects(deletedFiber);
				prevHostParent = hostParent;
				prevHostParentIsContainer = hostParentIsContainer;
				hostParent = null;
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				hostParent = prevHostParent;
				hostParentIsContainer = prevHostParentIsContainer;
				if (null !== hostParent) if (hostParentIsContainer) try {
					(9 === hostParent.nodeType ? hostParent.body : "HTML" === hostParent.nodeName ? hostParent.ownerDocument.body : hostParent).removeChild(deletedFiber.stateNode), viewTransitionMutationContext = !0;
				} catch (error) {
					captureCommitPhaseError(deletedFiber, nearestMountedAncestor, error);
				}
				else try {
					hostParent.removeChild(deletedFiber.stateNode), viewTransitionMutationContext = !0;
				} catch (error) {
					captureCommitPhaseError(deletedFiber, nearestMountedAncestor, error);
				}
				break;
			case 18:
				null !== hostParent && (hostParentIsContainer ? (finishedRoot = hostParent, clearHydrationBoundary(9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot, deletedFiber.stateNode), retryIfBlockedOn(finishedRoot)) : clearHydrationBoundary(hostParent, deletedFiber.stateNode));
				break;
			case 4:
				prevHostParent = hostParent;
				prevHostParentIsContainer = hostParentIsContainer;
				hostParent = deletedFiber.stateNode.containerInfo;
				hostParentIsContainer = !0;
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				hostParent = prevHostParent;
				hostParentIsContainer = prevHostParentIsContainer;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				commitHookEffectListUnmount(2, deletedFiber, nearestMountedAncestor);
				offscreenSubtreeWasHidden || commitHookEffectListUnmount(4, deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 1:
				offscreenSubtreeWasHidden || (safelyDetachRef(deletedFiber, nearestMountedAncestor), prevHostParent = deletedFiber.stateNode, "function" === typeof prevHostParent.componentWillUnmount && safelyCallComponentWillUnmount(deletedFiber, nearestMountedAncestor, prevHostParent));
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 21:
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 22:
				offscreenSubtreeWasHidden = (prevHostParent = offscreenSubtreeWasHidden) || null !== deletedFiber.memoizedState;
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				offscreenSubtreeWasHidden = prevHostParent;
				break;
			case 30:
				safelyDetachRef(deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 7:
				offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			default: recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
		}
	}
	function commitActivityHydrationCallbacks(finishedRoot, finishedWork) {
		if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot))) {
			finishedRoot = finishedRoot.dehydrated;
			try {
				retryIfBlockedOn(finishedRoot);
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
	}
	function commitSuspenseHydrationCallbacks(finishedRoot, finishedWork) {
		if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot)))) try {
			retryIfBlockedOn(finishedRoot);
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function getRetryCache(finishedWork) {
		switch (finishedWork.tag) {
			case 31:
			case 13:
			case 19:
				var retryCache = finishedWork.stateNode;
				null === retryCache && (retryCache = finishedWork.stateNode = new PossiblyWeakSet());
				return retryCache;
			case 22: return finishedWork = finishedWork.stateNode, retryCache = finishedWork._retryCache, null === retryCache && (retryCache = finishedWork._retryCache = new PossiblyWeakSet()), retryCache;
			default: throw Error(formatProdErrorMessage(435, finishedWork.tag));
		}
	}
	function attachSuspenseRetryListeners(finishedWork, wakeables) {
		var retryCache = getRetryCache(finishedWork);
		wakeables.forEach(function(wakeable) {
			if (!retryCache.has(wakeable)) {
				retryCache.add(wakeable);
				var retry = resolveRetryWakeable.bind(null, finishedWork, wakeable);
				wakeable.then(retry, retry);
			}
		});
	}
	function recursivelyTraverseMutationEffects(root$jscomp$0, parentFiber, lanes) {
		var deletions = parentFiber.deletions;
		if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
			var childToDelete = deletions[i], root = root$jscomp$0, returnFiber = parentFiber, parent = returnFiber;
			a: for (; null !== parent;) {
				switch (parent.tag) {
					case 27:
						if (isSingletonScope(parent.type)) {
							hostParent = parent.stateNode;
							hostParentIsContainer = !1;
							break a;
						}
						break;
					case 5:
						hostParent = parent.stateNode;
						hostParentIsContainer = !1;
						break a;
					case 3:
					case 4:
						hostParent = parent.stateNode.containerInfo;
						hostParentIsContainer = !0;
						break a;
				}
				parent = parent.return;
			}
			if (null === hostParent) throw Error(formatProdErrorMessage(160));
			commitDeletionEffectsOnFiber(root, returnFiber, childToDelete);
			hostParent = null;
			hostParentIsContainer = !1;
			root = childToDelete.alternate;
			null !== root && (root.return = null);
			childToDelete.return = null;
		}
		if (parentFiber.subtreeFlags & 13886) for (parentFiber = parentFiber.child; null !== parentFiber;) commitMutationEffectsOnFiber(parentFiber, root$jscomp$0, lanes), parentFiber = parentFiber.sibling;
	}
	var currentHoistableRoot = null;
	function commitMutationEffectsOnFiber(finishedWork, root, lanes) {
		var current = finishedWork.alternate, flags = finishedWork.flags;
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (flags & 4 && (current = finishedWork.updateQueue, current = null !== current ? current.events : null, null !== current)) for (var ii = 0; ii < current.length; ii++) {
					var _eventPayloads$ii2 = current[ii];
					_eventPayloads$ii2.ref.impl = _eventPayloads$ii2.nextImpl;
				}
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 4 && (commitHookEffectListUnmount(3, finishedWork, finishedWork.return), commitHookEffectListMount(3, finishedWork), commitHookEffectListUnmount(5, finishedWork, finishedWork.return));
				break;
			case 1:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				flags & 64 && offscreenSubtreeIsHidden && (finishedWork = finishedWork.updateQueue, null !== finishedWork && (root = finishedWork.callbacks, null !== root && (lanes = finishedWork.shared.hiddenCallbacks, finishedWork.shared.hiddenCallbacks = null === lanes ? root : lanes.concat(root))));
				break;
			case 26:
				ii = currentHoistableRoot;
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				if (flags & 4) if (flags = null !== current ? current.memoizedState : null, lanes = finishedWork.memoizedState, null === current) if (null === lanes) if (null === finishedWork.stateNode) if (offscreenSubtreeIsHidden) finishedWork.stateNode = createHoistableInstance(finishedWork.type, finishedWork.memoizedProps, root.containerInfo, finishedWork);
				else {
					a: {
						root = finishedWork.type;
						lanes = finishedWork.memoizedProps;
						flags = ii.ownerDocument || ii;
						b: switch (root) {
							case "title":
								current = flags.getElementsByTagName("title")[0];
								if (!current || current[internalHoistableMarker] || current[internalInstanceKey] || "http://www.w3.org/2000/svg" === current.namespaceURI || current.hasAttribute("itemprop")) current = flags.createElement(root), flags.head.insertBefore(current, flags.querySelector("head > title"));
								setInitialProperties(current, root, lanes);
								current[internalInstanceKey] = finishedWork;
								markNodeAsHoistable(current);
								root = current;
								break a;
							case "link":
								if (ii = getHydratableHoistableCache("link", "href", flags).get(root + (lanes.href || ""))) {
									for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++) if (current = ii[_eventPayloads$ii2], current.getAttribute("href") === (null == lanes.href || "" === lanes.href ? null : lanes.href) && current.getAttribute("rel") === (null == lanes.rel ? null : lanes.rel) && current.getAttribute("title") === (null == lanes.title ? null : lanes.title) && current.getAttribute("crossorigin") === (null == lanes.crossOrigin ? null : lanes.crossOrigin)) {
										ii.splice(_eventPayloads$ii2, 1);
										break b;
									}
								}
								current = flags.createElement(root);
								setInitialProperties(current, root, lanes);
								flags.head.appendChild(current);
								break;
							case "meta":
								if (ii = getHydratableHoistableCache("meta", "content", flags).get(root + (lanes.content || ""))) {
									for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++) if (current = ii[_eventPayloads$ii2], current.getAttribute("content") === (null == lanes.content ? null : "" + lanes.content) && current.getAttribute("name") === (null == lanes.name ? null : lanes.name) && current.getAttribute("property") === (null == lanes.property ? null : lanes.property) && current.getAttribute("http-equiv") === (null == lanes.httpEquiv ? null : lanes.httpEquiv) && current.getAttribute("charset") === (null == lanes.charSet ? null : lanes.charSet)) {
										ii.splice(_eventPayloads$ii2, 1);
										break b;
									}
								}
								current = flags.createElement(root);
								setInitialProperties(current, root, lanes);
								flags.head.appendChild(current);
								break;
							default: throw Error(formatProdErrorMessage(468, root));
						}
						current[internalInstanceKey] = finishedWork;
						markNodeAsHoistable(current);
						root = current;
					}
					finishedWork.stateNode = root;
				}
				else offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode);
				else finishedWork.stateNode = acquireResource(ii, lanes, finishedWork.memoizedProps);
				else flags !== lanes ? (null === flags ? (root = current.stateNode, null === root || offscreenSubtreeWasHidden || root.parentNode.removeChild(root)) : flags.count--, null === lanes ? offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode) : acquireResource(ii, lanes, finishedWork.memoizedProps)) : null === lanes && null !== finishedWork.stateNode && commitHostUpdate(finishedWork, finishedWork.memoizedProps, current.memoizedProps);
				break;
			case 27:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				null !== current && flags & 4 && commitHostUpdate(finishedWork, finishedWork.memoizedProps, current.memoizedProps);
				break;
			case 5:
				ii = offscreenDirectParentIsHidden;
				offscreenDirectParentIsHidden = !1;
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				offscreenDirectParentIsHidden = ii;
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				if (finishedWork.flags & 32) {
					root = finishedWork.stateNode;
					try {
						setTextContent(root, ""), viewTransitionMutationContext = !0;
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				}
				flags & 4 && null != finishedWork.stateNode && (root = finishedWork.memoizedProps, commitHostUpdate(finishedWork, root, null !== current ? current.memoizedProps : root));
				flags & 1024 && (needsFormReset = !0);
				break;
			case 6:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				if (flags & 4) {
					if (null === finishedWork.stateNode) throw Error(formatProdErrorMessage(162));
					root = finishedWork.memoizedProps;
					lanes = finishedWork.stateNode;
					try {
						lanes.nodeValue = root, viewTransitionMutationContext = !0;
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				}
				break;
			case 3:
				viewTransitionMutationContext = !1;
				tagCaches = null;
				ii = currentHoistableRoot;
				currentHoistableRoot = getHoistableRoot(root.containerInfo);
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				currentHoistableRoot = ii;
				commitReconciliationEffects(finishedWork);
				if (flags & 4 && null !== current && current.memoizedState.isDehydrated) try {
					retryIfBlockedOn(root.containerInfo);
				} catch (error) {
					captureCommitPhaseError(finishedWork, finishedWork.return, error);
				}
				needsFormReset && (needsFormReset = !1, recursivelyResetForms(finishedWork));
				viewTransitionMutationContext = !1;
				break;
			case 4:
				flags = offscreenDirectParentIsHidden;
				offscreenDirectParentIsHidden = offscreenSubtreeIsHidden;
				current = pushMutationContext();
				ii = currentHoistableRoot;
				currentHoistableRoot = getHoistableRoot(finishedWork.stateNode.containerInfo);
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				currentHoistableRoot = ii;
				viewTransitionMutationContext && inUpdateViewTransition && (rootViewTransitionAffected = !0);
				viewTransitionMutationContext = current;
				offscreenDirectParentIsHidden = flags;
				break;
			case 12:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				break;
			case 31:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
				break;
			case 13:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				finishedWork.child.flags & 8192 && null !== finishedWork.memoizedState !== (null !== current && null !== current.memoizedState) && (globalMostRecentFallbackTime = now());
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
				break;
			case 22:
				ii = null !== finishedWork.memoizedState;
				_eventPayloads$ii2 = null !== current && null !== current.memoizedState;
				var prevOffscreenSubtreeIsHidden = offscreenSubtreeIsHidden, prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden, prevOffscreenDirectParentIsHidden$166 = offscreenDirectParentIsHidden;
				offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden || ii;
				offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166 || ii;
				offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden || _eventPayloads$ii2;
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden;
				offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166;
				offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden;
				commitReconciliationEffects(finishedWork);
				flags & 8192 && (root = finishedWork.stateNode, root._visibility = ii ? root._visibility & -2 : root._visibility | 1, !ii || null === current || _eventPayloads$ii2 || offscreenSubtreeIsHidden || offscreenSubtreeWasHidden || (root = _eventPayloads$ii2 || offscreenSubtreeWasHidden, lanes = offscreenSubtreeIsHidden, current = offscreenSubtreeWasHidden, offscreenSubtreeIsHidden = ii || offscreenSubtreeIsHidden, offscreenSubtreeWasHidden = root, recursivelyTraverseDisappearLayoutEffects(finishedWork, 2), offscreenSubtreeIsHidden = lanes, offscreenSubtreeWasHidden = current), !ii && offscreenDirectParentIsHidden || hideOrUnhideAllChildren(finishedWork, ii));
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (lanes = root.retryQueue, null !== lanes && (root.retryQueue = null, attachSuspenseRetryListeners(finishedWork, lanes))));
				break;
			case 19:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
				break;
			case 30:
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				flags = pushMutationContext();
				ii = inUpdateViewTransition;
				_eventPayloads$ii2 = (lanes & 335544064) === lanes;
				prevOffscreenSubtreeIsHidden = finishedWork.memoizedProps;
				inUpdateViewTransition = _eventPayloads$ii2 && "none" !== getViewTransitionClassName(prevOffscreenSubtreeIsHidden.default, prevOffscreenSubtreeIsHidden.update);
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				_eventPayloads$ii2 && null !== current && viewTransitionMutationContext && (finishedWork.flags |= 4);
				inUpdateViewTransition = ii;
				viewTransitionMutationContext = flags;
				break;
			case 21: break;
			case 7: flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return)), current && null !== current.stateNode && (current.stateNode._fragmentFiber = finishedWork);
			default: recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork);
		}
	}
	function commitReconciliationEffects(finishedWork) {
		var flags = finishedWork.flags;
		if (flags & 2) {
			try {
				for (var hostParentFiber, parentFiber = finishedWork.return; null !== parentFiber;) {
					if (isHostParent(parentFiber)) {
						hostParentFiber = parentFiber;
						break;
					}
					parentFiber = parentFiber.return;
				}
				parentFiber = null;
				for (var parent = finishedWork.return; null !== parent;) {
					if (isFragmentInstanceParent(parent)) {
						var fragmentInstance = parent.stateNode;
						null === parentFiber ? parentFiber = [fragmentInstance] : parentFiber.push(fragmentInstance);
					}
					if (isFragmentInstanceHostBoundary(parent)) break;
					parent = parent.return;
				}
				var JSCompiler_inline_result = parentFiber;
				if (null == hostParentFiber) throw Error(formatProdErrorMessage(160));
				switch (hostParentFiber.tag) {
					case 27:
						var parent$jscomp$0 = hostParentFiber.stateNode;
						insertOrAppendPlacementNode(finishedWork, getHostSibling(finishedWork), parent$jscomp$0, JSCompiler_inline_result);
						break;
					case 5:
						var parent$149 = hostParentFiber.stateNode;
						hostParentFiber.flags & 32 && (setTextContent(parent$149, ""), hostParentFiber.flags &= -33);
						insertOrAppendPlacementNode(finishedWork, getHostSibling(finishedWork), parent$149, JSCompiler_inline_result);
						break;
					case 3:
					case 4:
						var parent$151 = hostParentFiber.stateNode.containerInfo;
						insertOrAppendPlacementNodeIntoContainer(finishedWork, getHostSibling(finishedWork), parent$151, JSCompiler_inline_result);
						break;
					default: throw Error(formatProdErrorMessage(161));
				}
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
			finishedWork.flags &= -3;
		}
		flags & 4096 && (finishedWork.flags &= -4097);
	}
	function recursivelyResetForms(parentFiber) {
		if (parentFiber.subtreeFlags & 1024) for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var fiber = parentFiber;
			recursivelyResetForms(fiber);
			5 === fiber.tag && fiber.flags & 1024 && (fiber = fiber.stateNode, _enabled = !0, fiber.reset(), _enabled = !1);
			parentFiber = parentFiber.sibling;
		}
	}
	function recursivelyTraverseAfterMutationEffects(root, parentFiber) {
		if (parentFiber.subtreeFlags & 9270) for (parentFiber = parentFiber.child; null !== parentFiber;) commitAfterMutationEffectsOnFiber(parentFiber, root), parentFiber = parentFiber.sibling;
		else measureNestedViewTransitions(parentFiber, !1);
	}
	function commitAfterMutationEffectsOnFiber(finishedWork, root) {
		var current = finishedWork.alternate;
		if (null === current) commitEnterViewTransitions(finishedWork, !1);
		else switch (finishedWork.tag) {
			case 3:
				rootViewTransitionNameCanceled = viewTransitionContextChanged = !1;
				pushViewTransitionCancelableScope();
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				if (!viewTransitionContextChanged && !rootViewTransitionAffected) {
					finishedWork = viewTransitionCancelableChildren;
					if (null !== finishedWork) for (var i = 0; i < finishedWork.length; i += 3) {
						current = finishedWork[i];
						var oldName = finishedWork[i + 1];
						restoreViewTransitionName(current, finishedWork[i + 2]);
						current = current.ownerDocument.documentElement;
						null !== current && current.animate({
							opacity: [0, 0],
							pointerEvents: ["none", "none"]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition-group(" + oldName + ")"
						});
					}
					finishedWork = root.containerInfo;
					finishedWork = 9 === finishedWork.nodeType ? finishedWork.documentElement : finishedWork.ownerDocument.documentElement;
					null !== finishedWork && "" === finishedWork.style.viewTransitionName && (finishedWork.style.viewTransitionName = "none", finishedWork.animate({
						opacity: [0, 0],
						pointerEvents: ["none", "none"]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition-group(root)"
					}), finishedWork.animate({
						width: [0, 0],
						height: [0, 0]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition"
					}));
					rootViewTransitionNameCanceled = !0;
				}
				viewTransitionCancelableChildren = null;
				break;
			case 5:
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				break;
			case 4:
				i = viewTransitionContextChanged;
				viewTransitionContextChanged = !1;
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				viewTransitionContextChanged && (rootViewTransitionAffected = !0);
				viewTransitionContextChanged = i;
				break;
			case 22:
				null === finishedWork.memoizedState && (null !== current.memoizedState ? commitEnterViewTransitions(finishedWork, !1) : recursivelyTraverseAfterMutationEffects(root, finishedWork));
				break;
			case 30:
				i = viewTransitionContextChanged;
				oldName = pushViewTransitionCancelableScope();
				viewTransitionContextChanged = !1;
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				viewTransitionContextChanged && (finishedWork.flags |= 4);
				var props = finishedWork.memoizedProps, state = finishedWork.stateNode;
				root = getViewTransitionName(props, state);
				state = getViewTransitionName(current.memoizedProps, state);
				var className = getViewTransitionClassName(props.default, props.update);
				"none" === className ? root = !1 : (props = current.memoizedState, current.memoizedState = null, current = finishedWork.child, viewTransitionHostInstanceIdx = 0, root = measureViewTransitionHostInstancesRecursive(finishedWork, current, root, state, className, props, !0), viewTransitionHostInstanceIdx !== (null === props ? 0 : props.length) && (finishedWork.flags |= 32));
				0 !== (finishedWork.flags & 4) && root ? (scheduleViewTransitionEvent(finishedWork, finishedWork.memoizedProps.onUpdate), viewTransitionCancelableChildren = oldName) : null !== oldName && (oldName.push.apply(oldName, viewTransitionCancelableChildren), viewTransitionCancelableChildren = oldName);
				viewTransitionContextChanged = 0 !== (finishedWork.flags & 32) ? !0 : i;
				break;
			default: recursivelyTraverseAfterMutationEffects(root, finishedWork);
		}
	}
	function recursivelyTraverseLayoutEffects(root, parentFiber) {
		if (parentFiber.subtreeFlags & 8772) for (parentFiber = parentFiber.child; null !== parentFiber;) commitLayoutEffectOnFiber(root, parentFiber.alternate, parentFiber), parentFiber = parentFiber.sibling;
	}
	function recursivelyTraverseDisappearLayoutEffects(parentFiber, layoutEffectTraversalFlags$jscomp$0) {
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var finishedWork = parentFiber, layoutEffectTraversalFlags = layoutEffectTraversalFlags$jscomp$0;
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					commitHookEffectListUnmount(4, finishedWork, finishedWork.return);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 1:
					safelyDetachRef(finishedWork, finishedWork.return);
					var instance = finishedWork.stateNode;
					"function" === typeof instance.componentWillUnmount && safelyCallComponentWillUnmount(finishedWork, finishedWork.return, instance);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 27: 0 !== (layoutEffectTraversalFlags & 2) && releaseSingletonInstance(finishedWork.stateNode, finishedWork.type, finishedWork.memoizedProps);
				case 5:
					safelyDetachRef(finishedWork, finishedWork.return);
					5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceDeletionEffects(finishedWork);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 6:
					commitFragmentInstanceDeletionEffects(finishedWork);
					break;
				case 26:
					safelyDetachRef(finishedWork, finishedWork.return);
					instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState || null === instance || offscreenSubtreeWasHidden || instance.parentNode.removeChild(instance);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 22:
					null === finishedWork.memoizedState && recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 30:
					safelyDetachRef(finishedWork, finishedWork.return);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 7: safelyDetachRef(finishedWork, finishedWork.return);
				default: recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function recursivelyTraverseReappearLayoutEffects(finishedRoot$jscomp$0, parentFiber, layoutEffectTraversalFlags) {
		layoutEffectTraversalFlags = 0 !== (parentFiber.subtreeFlags & 8772) ? layoutEffectTraversalFlags : layoutEffectTraversalFlags & -2;
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var current = parentFiber.alternate, finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags, includeWorkInProgressEffects = 0 !== (layoutEffectTraversalFlags & 1);
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 15:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					commitHookEffectListMount(4, finishedWork);
					break;
				case 1:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					current = finishedWork;
					finishedRoot = current.stateNode;
					if ("function" === typeof finishedRoot.componentDidMount) try {
						finishedRoot.componentDidMount();
					} catch (error) {
						captureCommitPhaseError(current, current.return, error);
					}
					current = finishedWork;
					finishedRoot = current.updateQueue;
					if (null !== finishedRoot) {
						var instance = current.stateNode;
						try {
							var hiddenCallbacks = finishedRoot.shared.hiddenCallbacks;
							if (null !== hiddenCallbacks) for (finishedRoot.shared.hiddenCallbacks = null, finishedRoot = 0; finishedRoot < hiddenCallbacks.length; finishedRoot++) callCallback(hiddenCallbacks[finishedRoot], instance);
						} catch (error) {
							captureCommitPhaseError(current, current.return, error);
						}
					}
					includeWorkInProgressEffects && flags & 64 && commitClassCallbacks(finishedWork);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 27: 0 !== (layoutEffectTraversalFlags & 2) && commitHostSingletonAcquisition(finishedWork);
				case 5:
					5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceInsertionEffects(finishedWork);
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 6:
					commitFragmentInstanceInsertionEffects(finishedWork);
					break;
				case 26:
					instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState || null === instance || offscreenSubtreeIsHidden || mountHoistable(getHoistableRoot(instance.ownerDocument), finishedWork.type, instance);
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 12:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					break;
				case 31:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
					break;
				case 13:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
					break;
				case 22:
					null === finishedWork.memoizedState && recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 30:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 7: safelyAttachRef(finishedWork, finishedWork.return);
				default: recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function commitOffscreenPassiveMountEffects(current, finishedWork) {
		var previousCache = null;
		null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (previousCache = current.memoizedState.cachePool.pool);
		current = null;
		null !== finishedWork.memoizedState && null !== finishedWork.memoizedState.cachePool && (current = finishedWork.memoizedState.cachePool.pool);
		current !== previousCache && (null != current && current.refCount++, null != previousCache && releaseCache(previousCache));
	}
	function commitCachePassiveMountEffect(current, finishedWork) {
		current = null;
		null !== finishedWork.alternate && (current = finishedWork.alternate.memoizedState.cache);
		finishedWork = finishedWork.memoizedState.cache;
		finishedWork !== current && (finishedWork.refCount++, null != current && releaseCache(current));
	}
	function recursivelyTraversePassiveMountEffects(root, parentFiber, committedLanes, committedTransitions) {
		var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
		if (parentFiber.subtreeFlags & (isViewTransitionEligible ? 10262 : 10256)) for (parentFiber = parentFiber.child; null !== parentFiber;) commitPassiveMountOnFiber(root, parentFiber, committedLanes, committedTransitions), parentFiber = parentFiber.sibling;
		else isViewTransitionEligible && restoreNestedViewTransitions(parentFiber);
	}
	function commitPassiveMountOnFiber(finishedRoot, finishedWork, committedLanes, committedTransitions) {
		var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
		isViewTransitionEligible && null === finishedWork.alternate && null !== finishedWork.return && null !== finishedWork.return.alternate && restoreEnterOrExitViewTransitions(finishedWork);
		var flags = finishedWork.flags;
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 15:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				flags & 2048 && commitHookEffectListMount(9, finishedWork);
				break;
			case 1:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 3:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				isViewTransitionEligible && rootViewTransitionNameCanceled && (finishedRoot = finishedRoot.containerInfo, finishedRoot = 9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot, "root" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""), finishedRoot = finishedRoot.ownerDocument.documentElement, null !== finishedRoot && "none" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""));
				flags & 2048 && (flags = null, null !== finishedWork.alternate && (flags = finishedWork.alternate.memoizedState.cache), finishedWork = finishedWork.memoizedState.cache, finishedWork !== flags && (finishedWork.refCount++, null != flags && releaseCache(flags)));
				break;
			case 12:
				if (flags & 2048) {
					recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
					flags = finishedWork.stateNode;
					try {
						var _finishedWork$memoize2 = finishedWork.memoizedProps, id = _finishedWork$memoize2.id, onPostCommit = _finishedWork$memoize2.onPostCommit;
						"function" === typeof onPostCommit && onPostCommit(id, null === finishedWork.alternate ? "mount" : "update", flags.passiveEffectDuration, -0);
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				} else recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 31:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 13:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 23: break;
			case 22:
				_finishedWork$memoize2 = finishedWork.stateNode;
				id = finishedWork.alternate;
				null !== finishedWork.memoizedState ? (isViewTransitionEligible && null !== id && null === id.memoizedState && restoreEnterOrExitViewTransitions(id), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork)) : (isViewTransitionEligible && null !== id && null !== id.memoizedState && restoreEnterOrExitViewTransitions(finishedWork), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions) : (_finishedWork$memoize2._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, 0 !== (finishedWork.subtreeFlags & 10256))));
				flags & 2048 && commitOffscreenPassiveMountEffects(id, finishedWork);
				break;
			case 24:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
				break;
			case 30:
				isViewTransitionEligible && (flags = finishedWork.alternate, null !== flags && (restoreViewTransitionOnHostInstances(flags.child, !0), restoreViewTransitionOnHostInstances(finishedWork.child, !0)));
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			default: recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
		}
	}
	function recursivelyTraverseReconnectPassiveEffects(finishedRoot$jscomp$0, parentFiber, committedLanes$jscomp$0, committedTransitions$jscomp$0, includeWorkInProgressEffects) {
		includeWorkInProgressEffects = includeWorkInProgressEffects && 0 !== (parentFiber.subtreeFlags & 10256);
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, committedLanes = committedLanes$jscomp$0, committedTransitions = committedTransitions$jscomp$0, flags = finishedWork.flags;
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 15:
					recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
					commitHookEffectListMount(8, finishedWork);
					break;
				case 23: break;
				case 22:
					var instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState ? instance._visibility & 2 ? recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork) : (instance._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects));
					includeWorkInProgressEffects && flags & 2048 && commitOffscreenPassiveMountEffects(finishedWork.alternate, finishedWork);
					break;
				case 24:
					recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
					includeWorkInProgressEffects && flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
					break;
				default: recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function recursivelyTraverseAtomicPassiveEffects(finishedRoot$jscomp$0, parentFiber) {
		if (parentFiber.subtreeFlags & 10256) for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags;
			switch (finishedWork.tag) {
				case 22:
					recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
					flags & 2048 && commitOffscreenPassiveMountEffects(finishedWork.alternate, finishedWork);
					break;
				case 24:
					recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
					flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
					break;
				default: recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	var suspenseyCommitFlag = 8192;
	function recursivelyAccumulateSuspenseyCommit(parentFiber, committedLanes, suspendedState) {
		if (parentFiber.subtreeFlags & suspenseyCommitFlag) for (parentFiber = parentFiber.child; null !== parentFiber;) accumulateSuspenseyCommitOnFiber(parentFiber, committedLanes, suspendedState), parentFiber = parentFiber.sibling;
	}
	function accumulateSuspenseyCommitOnFiber(fiber, committedLanes, suspendedState) {
		switch (fiber.tag) {
			case 26:
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				fiber.flags & suspenseyCommitFlag && (null !== fiber.memoizedState ? suspendResource(suspendedState, currentHoistableRoot, fiber.memoizedState, fiber.memoizedProps) : (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber)));
				break;
			case 5:
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				fiber.flags & suspenseyCommitFlag && (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber));
				break;
			case 3:
			case 4:
				var previousHoistableRoot = currentHoistableRoot;
				currentHoistableRoot = getHoistableRoot(fiber.stateNode.containerInfo);
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				currentHoistableRoot = previousHoistableRoot;
				break;
			case 22:
				null === fiber.memoizedState && (previousHoistableRoot = fiber.alternate, null !== previousHoistableRoot && null !== previousHoistableRoot.memoizedState ? (previousHoistableRoot = suspenseyCommitFlag, suspenseyCommitFlag = 16777216, recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState), suspenseyCommitFlag = previousHoistableRoot) : recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState));
				break;
			case 30:
				if (0 !== (fiber.flags & suspenseyCommitFlag) && (previousHoistableRoot = fiber.memoizedProps.name, null != previousHoistableRoot && "auto" !== previousHoistableRoot)) {
					var state = fiber.stateNode;
					state.paired = null;
					null === appearingViewTransitions && (appearingViewTransitions = /* @__PURE__ */ new Map());
					appearingViewTransitions.set(previousHoistableRoot, state);
				}
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				break;
			default: recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
		}
	}
	function detachAlternateSiblings(parentFiber) {
		var previousFiber = parentFiber.alternate;
		if (null !== previousFiber && (parentFiber = previousFiber.child, null !== parentFiber)) {
			previousFiber.child = null;
			do
				previousFiber = parentFiber.sibling, parentFiber.sibling = null, parentFiber = previousFiber;
			while (null !== parentFiber);
		}
	}
	function recursivelyTraversePassiveUnmountEffects(parentFiber) {
		var deletions = parentFiber.deletions;
		if (0 !== (parentFiber.flags & 16)) {
			if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
				var childToDelete = deletions[i];
				nextEffect = childToDelete;
				commitPassiveUnmountEffectsInsideOfDeletedTree_begin(childToDelete, parentFiber);
			}
			detachAlternateSiblings(parentFiber);
		}
		if (parentFiber.subtreeFlags & 10256) for (parentFiber = parentFiber.child; null !== parentFiber;) commitPassiveUnmountOnFiber(parentFiber), parentFiber = parentFiber.sibling;
	}
	function commitPassiveUnmountOnFiber(finishedWork) {
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 15:
				recursivelyTraversePassiveUnmountEffects(finishedWork);
				finishedWork.flags & 2048 && commitHookEffectListUnmount(9, finishedWork, finishedWork.return);
				break;
			case 3:
				recursivelyTraversePassiveUnmountEffects(finishedWork);
				break;
			case 12:
				recursivelyTraversePassiveUnmountEffects(finishedWork);
				break;
			case 22:
				var instance = finishedWork.stateNode;
				null !== finishedWork.memoizedState && instance._visibility & 2 && (null === finishedWork.return || 13 !== finishedWork.return.tag) ? (instance._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(finishedWork)) : recursivelyTraversePassiveUnmountEffects(finishedWork);
				break;
			default: recursivelyTraversePassiveUnmountEffects(finishedWork);
		}
	}
	function recursivelyTraverseDisconnectPassiveEffects(parentFiber) {
		var deletions = parentFiber.deletions;
		if (0 !== (parentFiber.flags & 16)) {
			if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
				var childToDelete = deletions[i];
				nextEffect = childToDelete;
				commitPassiveUnmountEffectsInsideOfDeletedTree_begin(childToDelete, parentFiber);
			}
			detachAlternateSiblings(parentFiber);
		}
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			deletions = parentFiber;
			switch (deletions.tag) {
				case 0:
				case 11:
				case 15:
					commitHookEffectListUnmount(8, deletions, deletions.return);
					recursivelyTraverseDisconnectPassiveEffects(deletions);
					break;
				case 22:
					i = deletions.stateNode;
					i._visibility & 2 && (i._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(deletions));
					break;
				default: recursivelyTraverseDisconnectPassiveEffects(deletions);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function commitPassiveUnmountEffectsInsideOfDeletedTree_begin(deletedSubtreeRoot, nearestMountedAncestor) {
		for (; null !== nextEffect;) {
			var fiber = nextEffect;
			switch (fiber.tag) {
				case 0:
				case 11:
				case 15:
					commitHookEffectListUnmount(8, fiber, nearestMountedAncestor);
					break;
				case 23:
				case 22:
					if (null !== fiber.memoizedState && null !== fiber.memoizedState.cachePool) {
						var cache = fiber.memoizedState.cachePool.pool;
						null != cache && cache.refCount++;
					}
					break;
				case 24: releaseCache(fiber.memoizedState.cache);
			}
			cache = fiber.child;
			if (null !== cache) cache.return = fiber, nextEffect = cache;
			else a: for (fiber = deletedSubtreeRoot; null !== nextEffect;) {
				cache = nextEffect;
				var sibling = cache.sibling, returnFiber = cache.return;
				detachFiberAfterEffects(cache);
				if (cache === fiber) {
					nextEffect = null;
					break a;
				}
				if (null !== sibling) {
					sibling.return = returnFiber;
					nextEffect = sibling;
					break a;
				}
				nextEffect = returnFiber;
			}
		}
	}
	var DefaultAsyncDispatcher = {
		getCacheForType: function(resourceType) {
			var cache = readContext(CacheContext), cacheForType = cache.data.get(resourceType);
			void 0 === cacheForType && (cacheForType = resourceType(), cache.data.set(resourceType, cacheForType));
			return cacheForType;
		},
		cacheSignal: function() {
			return readContext(CacheContext).controller.signal;
		}
	}, PossiblyWeakMap = "function" === typeof WeakMap ? WeakMap : Map, executionContext = 0, workInProgressRoot = null, workInProgress = null, workInProgressRootRenderLanes = 0, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, workInProgressRootDidSkipSuspendedSiblings = !1, workInProgressRootIsPrerendering = !1, workInProgressRootDidAttachPingListener = !1, entangledRenderLanes = 0, workInProgressRootExitStatus = 0, workInProgressRootSkippedLanes = 0, workInProgressRootInterleavedUpdatedLanes = 0, workInProgressRootPingedLanes = 0, workInProgressDeferredLane = 0, workInProgressSuspendedRetryLanes = 0, workInProgressRootConcurrentErrors = null, workInProgressRootRecoverableErrors = null, workInProgressRootDidIncludeRecursiveRenderUpdate = !1, globalMostRecentFallbackTime = 0, globalMostRecentTransitionTime = 0, workInProgressRootRenderTargetTime = 1e400, workInProgressTransitions = null, legacyErrorBoundariesThatAlreadyFailed = null, pendingEffectsStatus = 0, pendingEffectsRoot = null, pendingFinishedWork = null, pendingEffectsLanes = 0, pendingEffectsRemainingLanes = 0, pendingPassiveTransitions = null, pendingRecoverableErrors = null, pendingViewTransition = null, pendingViewTransitionEvents = null, pendingTransitionTypes = null, nestedUpdateCount = 0, rootWithNestedUpdates = null;
	function requestUpdateLane() {
		return 0 !== (executionContext & 2) && 0 !== workInProgressRootRenderLanes ? workInProgressRootRenderLanes & -workInProgressRootRenderLanes : null !== ReactSharedInternals.T ? requestTransitionLane() : resolveUpdatePriority();
	}
	function requestDeferredLane() {
		if (0 === workInProgressDeferredLane) if (0 === (workInProgressRootRenderLanes & 536870912) || isHydrating) {
			var lane = nextTransitionDeferredLane;
			nextTransitionDeferredLane <<= 1;
			0 === (nextTransitionDeferredLane & 3932160) && (nextTransitionDeferredLane = 262144);
			workInProgressDeferredLane = lane;
		} else workInProgressDeferredLane = 536870912;
		lane = suspenseHandlerStackCursor.current;
		null !== lane && (lane.flags |= 32);
		return workInProgressDeferredLane;
	}
	function scheduleViewTransitionEvent(fiber, callback) {
		if (null != callback) {
			var state = fiber.stateNode, instance = state.ref;
			null === instance && (instance = state.ref = createViewTransitionInstance(getViewTransitionName(fiber.memoizedProps, state)));
			null === pendingViewTransitionEvents && (pendingViewTransitionEvents = []);
			pendingViewTransitionEvents.push(callback.bind(null, instance));
		}
	}
	function scheduleUpdateOnFiber(root, fiber, lane) {
		if (root === workInProgressRoot && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root.cancelPendingCommit) prepareFreshStack(root, 0), markRootSuspended(root, workInProgressRootRenderLanes, workInProgressDeferredLane, !1);
		markRootUpdated$1(root, lane);
		if (0 === (executionContext & 2) || root !== workInProgressRoot) root === workInProgressRoot && (0 === (executionContext & 2) && (workInProgressRootInterleavedUpdatedLanes |= lane), 4 === workInProgressRootExitStatus && markRootSuspended(root, workInProgressRootRenderLanes, workInProgressDeferredLane, !1)), ensureRootIsScheduled(root);
	}
	function performWorkOnRoot(root$jscomp$0, lanes, forceSync) {
		if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
		var shouldTimeSlice = !forceSync && 0 === (lanes & 127) && 0 === (lanes & root$jscomp$0.expiredLanes) || checkIfRootIsPrerendering(root$jscomp$0, lanes), exitStatus = shouldTimeSlice ? renderRootConcurrent(root$jscomp$0, lanes) : renderRootSync(root$jscomp$0, lanes, !0), renderWasConcurrent = shouldTimeSlice;
		do {
			if (0 === exitStatus) {
				workInProgressRootIsPrerendering && !shouldTimeSlice && markRootSuspended(root$jscomp$0, lanes, 0, !1);
				break;
			} else {
				forceSync = root$jscomp$0.current.alternate;
				if (renderWasConcurrent && !isRenderConsistentWithExternalStores(forceSync)) {
					exitStatus = renderRootSync(root$jscomp$0, lanes, !1);
					renderWasConcurrent = !1;
					continue;
				}
				if (2 === exitStatus) {
					renderWasConcurrent = lanes;
					if (root$jscomp$0.errorRecoveryDisabledLanes & renderWasConcurrent) var JSCompiler_inline_result = 0;
					else JSCompiler_inline_result = root$jscomp$0.pendingLanes & -536870913, JSCompiler_inline_result = 0 !== JSCompiler_inline_result ? JSCompiler_inline_result : JSCompiler_inline_result & 536870912 ? 536870912 : 0;
					if (0 !== JSCompiler_inline_result) {
						lanes = JSCompiler_inline_result;
						a: {
							var root = root$jscomp$0;
							exitStatus = workInProgressRootConcurrentErrors;
							var wasRootDehydrated = root.current.memoizedState.isDehydrated;
							wasRootDehydrated && (prepareFreshStack(root, JSCompiler_inline_result).flags |= 256);
							JSCompiler_inline_result = renderRootSync(root, JSCompiler_inline_result, !1);
							if (2 !== JSCompiler_inline_result && 6 !== JSCompiler_inline_result) {
								if (workInProgressRootDidAttachPingListener && !wasRootDehydrated) {
									root.errorRecoveryDisabledLanes |= renderWasConcurrent;
									workInProgressRootInterleavedUpdatedLanes |= renderWasConcurrent;
									exitStatus = 4;
									break a;
								}
								renderWasConcurrent = workInProgressRootRecoverableErrors;
								workInProgressRootRecoverableErrors = exitStatus;
								null !== renderWasConcurrent && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = renderWasConcurrent : workInProgressRootRecoverableErrors.push.apply(workInProgressRootRecoverableErrors, renderWasConcurrent));
							}
							exitStatus = JSCompiler_inline_result;
						}
						renderWasConcurrent = !1;
						if (2 !== exitStatus) continue;
					}
				}
				if (1 === exitStatus) {
					prepareFreshStack(root$jscomp$0, 0);
					markRootSuspended(root$jscomp$0, lanes, 0, !0);
					break;
				}
				a: {
					shouldTimeSlice = root$jscomp$0;
					renderWasConcurrent = exitStatus;
					switch (renderWasConcurrent) {
						case 0:
						case 1: throw Error(formatProdErrorMessage(345));
						case 4: if ((lanes & 4194048) !== lanes && (lanes & 62914560) !== lanes) break;
						case 6:
							markRootSuspended(shouldTimeSlice, lanes, workInProgressDeferredLane, !workInProgressRootDidSkipSuspendedSiblings);
							break a;
						case 2:
							workInProgressRootRecoverableErrors = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(formatProdErrorMessage(329));
					}
					if ((lanes & 62914560) === lanes && (exitStatus = globalMostRecentFallbackTime + 300 - now(), 10 < exitStatus)) {
						markRootSuspended(shouldTimeSlice, lanes, workInProgressDeferredLane, !workInProgressRootDidSkipSuspendedSiblings);
						if (0 !== getNextLanes(shouldTimeSlice, 0, !0)) break a;
						pendingEffectsLanes = lanes;
						shouldTimeSlice.timeoutHandle = scheduleTimeout(completeRootWhenReady.bind(null, shouldTimeSlice, forceSync, workInProgressRootRecoverableErrors, workInProgressTransitions, workInProgressRootDidIncludeRecursiveRenderUpdate, lanes, workInProgressDeferredLane, workInProgressRootInterleavedUpdatedLanes, workInProgressSuspendedRetryLanes, workInProgressRootDidSkipSuspendedSiblings, renderWasConcurrent, "Throttled", -0, 0), exitStatus);
						break a;
					}
					completeRootWhenReady(shouldTimeSlice, forceSync, workInProgressRootRecoverableErrors, workInProgressTransitions, workInProgressRootDidIncludeRecursiveRenderUpdate, lanes, workInProgressDeferredLane, workInProgressRootInterleavedUpdatedLanes, workInProgressSuspendedRetryLanes, workInProgressRootDidSkipSuspendedSiblings, renderWasConcurrent, null, -0, 0);
				}
			}
			break;
		} while (1);
		ensureRootIsScheduled(root$jscomp$0);
	}
	function completeRootWhenReady(root, finishedWork, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, completedRenderStartTime, completedRenderEndTime) {
		root.timeoutHandle = -1;
		var subtreeFlags = finishedWork.subtreeFlags, isViewTransitionEligible = (lanes & 335544064) === lanes;
		suspendedCommitReason = null;
		if (isViewTransitionEligible || subtreeFlags & 8192 || 16785408 === (subtreeFlags & 16785408)) {
			if (suspendedCommitReason = {
				stylesheets: null,
				count: 0,
				imgCount: 0,
				imgBytes: 0,
				suspenseyImages: [],
				waitingForImages: !0,
				waitingForViewTransition: !1,
				unsuspend: noop$1
			}, appearingViewTransitions = null, accumulateSuspenseyCommitOnFiber(finishedWork, lanes, suspendedCommitReason), isViewTransitionEligible && (subtreeFlags = suspendedCommitReason, isViewTransitionEligible = root.containerInfo, isViewTransitionEligible = (9 === isViewTransitionEligible.nodeType ? isViewTransitionEligible : isViewTransitionEligible.ownerDocument).__reactViewTransition, null != isViewTransitionEligible && (subtreeFlags.count++, subtreeFlags.waitingForViewTransition = !0, subtreeFlags = onUnsuspend.bind(subtreeFlags), isViewTransitionEligible.finished.then(subtreeFlags, subtreeFlags))), subtreeFlags = (lanes & 62914560) === lanes ? globalMostRecentFallbackTime - now() : (lanes & 4194048) === lanes ? globalMostRecentTransitionTime - now() : 0, subtreeFlags = waitForCommitToBeReady(suspendedCommitReason, subtreeFlags), null !== subtreeFlags) {
				pendingEffectsLanes = lanes;
				root.cancelPendingCommit = subtreeFlags(completeRoot.bind(null, root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, null, completedRenderStartTime, completedRenderEndTime));
				markRootSuspended(root, lanes, spawnedLane, !didSkipSuspendedSiblings);
				return;
			}
		}
		completeRoot(root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason);
	}
	function isRenderConsistentWithExternalStores(finishedWork) {
		for (var node = finishedWork;;) {
			var tag = node.tag;
			if ((0 === tag || 11 === tag || 15 === tag) && node.flags & 16384 && (tag = node.updateQueue, null !== tag && (tag = tag.stores, null !== tag))) for (var i = 0; i < tag.length; i++) {
				var check = tag[i], getSnapshot = check.getSnapshot;
				check = check.value;
				try {
					if (!objectIs(getSnapshot(), check)) return !1;
				} catch (error) {
					return !1;
				}
			}
			tag = node.child;
			if (node.subtreeFlags & 16384 && null !== tag) tag.return = node, node = tag;
			else {
				if (node === finishedWork) break;
				for (; null === node.sibling;) {
					if (null === node.return || node.return === finishedWork) return !0;
					node = node.return;
				}
				node.sibling.return = node.return;
				node = node.sibling;
			}
		}
		return !0;
	}
	function markRootSuspended(root, suspendedLanes, spawnedLane, didAttemptEntireTree) {
		suspendedLanes = getEntangledLanes(root, suspendedLanes);
		suspendedLanes &= ~workInProgressRootPingedLanes;
		suspendedLanes &= ~workInProgressRootInterleavedUpdatedLanes;
		root.suspendedLanes |= suspendedLanes;
		root.pingedLanes &= ~suspendedLanes;
		didAttemptEntireTree && (root.warmLanes |= suspendedLanes);
		didAttemptEntireTree = root.expirationTimes;
		for (var lanes = suspendedLanes; 0 < lanes;) {
			var index$6 = 31 - clz32(lanes), lane = 1 << index$6;
			didAttemptEntireTree[index$6] = -1;
			lanes &= ~lane;
		}
		0 !== spawnedLane && markSpawnedDeferredLane(root, spawnedLane, suspendedLanes);
	}
	function flushSyncWork$1() {
		return 0 === (executionContext & 6) ? (flushSyncWorkAcrossRoots_impl(0, !1), !1) : !0;
	}
	function resetWorkInProgressStack() {
		if (null !== workInProgress) {
			if (0 === workInProgressSuspendedReason) var interruptedWork = workInProgress.return;
			else interruptedWork = workInProgress, lastContextDependency = currentlyRenderingFiber$1 = null, resetHooksOnUnwind(interruptedWork), thenableState$1 = null, thenableIndexCounter$1 = 0, interruptedWork = workInProgress;
			for (; null !== interruptedWork;) unwindInterruptedWork(interruptedWork.alternate, interruptedWork), interruptedWork = interruptedWork.return;
			workInProgress = null;
		}
	}
	function prepareFreshStack(root, lanes) {
		var timeoutHandle = root.timeoutHandle;
		-1 !== timeoutHandle && (root.timeoutHandle = -1, cancelTimeout(timeoutHandle));
		timeoutHandle = root.cancelPendingCommit;
		null !== timeoutHandle && (root.cancelPendingCommit = null, timeoutHandle());
		pendingEffectsLanes = 0;
		resetWorkInProgressStack();
		workInProgressRoot = root;
		workInProgress = timeoutHandle = createWorkInProgress(root.current, null);
		workInProgressRootRenderLanes = lanes;
		workInProgressSuspendedReason = 0;
		workInProgressThrownValue = null;
		workInProgressRootDidSkipSuspendedSiblings = !1;
		workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes);
		workInProgressRootDidAttachPingListener = !1;
		workInProgressSuspendedRetryLanes = workInProgressDeferredLane = workInProgressRootPingedLanes = workInProgressRootInterleavedUpdatedLanes = workInProgressRootSkippedLanes = workInProgressRootExitStatus = 0;
		workInProgressRootRecoverableErrors = workInProgressRootConcurrentErrors = null;
		workInProgressRootDidIncludeRecursiveRenderUpdate = !1;
		entangledRenderLanes = getEntangledLanes(root, lanes);
		finishQueueingConcurrentUpdates();
		return timeoutHandle;
	}
	function handleThrow(root, thrownValue) {
		currentlyRenderingFiber = null;
		ReactSharedInternals.H = ContextOnlyDispatcher;
		thrownValue === SuspenseException || thrownValue === SuspenseActionException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 3) : thrownValue === SuspenseyCommitException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 4) : workInProgressSuspendedReason = thrownValue === SelectiveHydrationException ? 8 : null !== thrownValue && "object" === typeof thrownValue && "function" === typeof thrownValue.then ? 6 : 1;
		workInProgressThrownValue = thrownValue;
		null === workInProgress && (workInProgressRootExitStatus = 1, logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current)));
	}
	function shouldRemainOnPreviousScreen() {
		var handler = suspenseHandlerStackCursor.current;
		return null === handler ? !0 : (workInProgressRootRenderLanes & 4194048) === workInProgressRootRenderLanes ? null === shellBoundary ? !0 : !1 : (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes || 0 !== (workInProgressRootRenderLanes & 536870912) ? handler === shellBoundary : !1;
	}
	function pushDispatcher() {
		var prevDispatcher = ReactSharedInternals.H;
		ReactSharedInternals.H = ContextOnlyDispatcher;
		return null === prevDispatcher ? ContextOnlyDispatcher : prevDispatcher;
	}
	function pushAsyncDispatcher() {
		var prevAsyncDispatcher = ReactSharedInternals.A;
		ReactSharedInternals.A = DefaultAsyncDispatcher;
		return prevAsyncDispatcher;
	}
	function renderDidSuspendDelayIfPossible() {
		workInProgressRootExitStatus = 4;
		workInProgressRootDidSkipSuspendedSiblings || (workInProgressRootRenderLanes & 4194048) !== workInProgressRootRenderLanes && null !== suspenseHandlerStackCursor.current || (workInProgressRootIsPrerendering = !0);
		0 === (workInProgressRootSkippedLanes & 0x7ffffff) && 0 === (workInProgressRootInterleavedUpdatedLanes & 0x7ffffff) || null === workInProgressRoot || markRootSuspended(workInProgressRoot, workInProgressRootRenderLanes, workInProgressDeferredLane, !1);
	}
	function renderRootSync(root, lanes, shouldYieldForPrerendering) {
		var prevExecutionContext = executionContext;
		executionContext |= 2;
		var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
		if (workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes) workInProgressTransitions = null, prepareFreshStack(root, lanes);
		lanes = !1;
		var exitStatus = workInProgressRootExitStatus;
		a: do
			try {
				if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
					var unitOfWork = workInProgress, thrownValue = workInProgressThrownValue;
					switch (workInProgressSuspendedReason) {
						case 8:
							resetWorkInProgressStack();
							exitStatus = 6;
							break a;
						case 3:
						case 2:
						case 9:
						case 6:
							null === suspenseHandlerStackCursor.current && (lanes = !0);
							var reason = workInProgressSuspendedReason;
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
							if (shouldYieldForPrerendering && workInProgressRootIsPrerendering) {
								exitStatus = 0;
								break a;
							}
							break;
						default: reason = workInProgressSuspendedReason, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
					}
				}
				workLoopSync();
				exitStatus = workInProgressRootExitStatus;
				break;
			} catch (thrownValue$184) {
				handleThrow(root, thrownValue$184);
			}
		while (1);
		lanes && root.shellSuspendCounter++;
		lastContextDependency = currentlyRenderingFiber$1 = null;
		executionContext = prevExecutionContext;
		ReactSharedInternals.H = prevDispatcher;
		ReactSharedInternals.A = prevAsyncDispatcher;
		null === workInProgress && (workInProgressRoot = null, workInProgressRootRenderLanes = 0, finishQueueingConcurrentUpdates());
		return exitStatus;
	}
	function workLoopSync() {
		for (; null !== workInProgress;) performUnitOfWork(workInProgress);
	}
	function renderRootConcurrent(root, lanes) {
		var prevExecutionContext = executionContext;
		executionContext |= 2;
		var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
		workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes ? (workInProgressTransitions = null, workInProgressRootRenderTargetTime = now() + 500, prepareFreshStack(root, lanes)) : workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes);
		a: do
			try {
				if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
					lanes = workInProgress;
					var thrownValue = workInProgressThrownValue;
					b: switch (workInProgressSuspendedReason) {
						case 1:
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, lanes, thrownValue, 1);
							break;
						case 2:
						case 9:
							if (isThenableResolved(thrownValue)) {
								workInProgressSuspendedReason = 0;
								workInProgressThrownValue = null;
								replaySuspendedUnitOfWork(lanes);
								break;
							}
							lanes = function() {
								2 !== workInProgressSuspendedReason && 9 !== workInProgressSuspendedReason || workInProgressRoot !== root || (workInProgressSuspendedReason = 7);
								ensureRootIsScheduled(root);
							};
							thrownValue.then(lanes, lanes);
							break a;
						case 3:
							workInProgressSuspendedReason = 7;
							break a;
						case 4:
							workInProgressSuspendedReason = 5;
							break a;
						case 7:
							isThenableResolved(thrownValue) ? (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, replaySuspendedUnitOfWork(lanes)) : (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, lanes, thrownValue, 7));
							break;
						case 5:
							var resource = null;
							switch (workInProgress.tag) {
								case 26: resource = workInProgress.memoizedState;
								case 5:
								case 27:
									var hostFiber = workInProgress;
									if (resource ? preloadResource(resource) : hostFiber.stateNode.complete) {
										workInProgressSuspendedReason = 0;
										workInProgressThrownValue = null;
										var sibling = hostFiber.sibling;
										if (null !== sibling) workInProgress = sibling;
										else {
											var returnFiber = hostFiber.return;
											null !== returnFiber ? (workInProgress = returnFiber, completeUnitOfWork(returnFiber)) : workInProgress = null;
										}
										break b;
									}
							}
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, lanes, thrownValue, 5);
							break;
						case 6:
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, lanes, thrownValue, 6);
							break;
						case 8:
							resetWorkInProgressStack();
							workInProgressRootExitStatus = 6;
							break a;
						default: throw Error(formatProdErrorMessage(462));
					}
				}
				workLoopConcurrentByScheduler();
				break;
			} catch (thrownValue$186) {
				handleThrow(root, thrownValue$186);
			}
		while (1);
		lastContextDependency = currentlyRenderingFiber$1 = null;
		ReactSharedInternals.H = prevDispatcher;
		ReactSharedInternals.A = prevAsyncDispatcher;
		executionContext = prevExecutionContext;
		if (null !== workInProgress) return 0;
		workInProgressRoot = null;
		workInProgressRootRenderLanes = 0;
		finishQueueingConcurrentUpdates();
		return workInProgressRootExitStatus;
	}
	function workLoopConcurrentByScheduler() {
		for (; null !== workInProgress && !shouldYield();) performUnitOfWork(workInProgress);
	}
	function performUnitOfWork(unitOfWork) {
		var next = beginWork(unitOfWork.alternate, unitOfWork, entangledRenderLanes);
		unitOfWork.memoizedProps = unitOfWork.pendingProps;
		null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
	}
	function replaySuspendedUnitOfWork(unitOfWork) {
		var next = unitOfWork;
		var current = next.alternate;
		switch (next.tag) {
			case 15:
			case 0:
				next = replayFunctionComponent(current, next, next.pendingProps, next.type, void 0, workInProgressRootRenderLanes);
				break;
			case 11:
				next = replayFunctionComponent(current, next, next.pendingProps, next.type.render, next.ref, workInProgressRootRenderLanes);
				break;
			case 5:
				resetHooksOnUnwind(next);
				var fiber = next;
				fiber === hydrationParentFiber && (isHydrating ? (popToNextHostParent(fiber), 5 === fiber.tag && null != fiber.stateNode && (nextHydratableInstance = fiber.stateNode)) : (popToNextHostParent(fiber), isHydrating = !0));
			default: unwindInterruptedWork(current, next), next = workInProgress = resetWorkInProgress(next, entangledRenderLanes), next = beginWork(current, next, entangledRenderLanes);
		}
		unitOfWork.memoizedProps = unitOfWork.pendingProps;
		null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
	}
	function throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, suspendedReason) {
		lastContextDependency = currentlyRenderingFiber$1 = null;
		resetHooksOnUnwind(unitOfWork);
		thenableState$1 = null;
		thenableIndexCounter$1 = 0;
		var returnFiber = unitOfWork.return;
		try {
			if (throwException(root, returnFiber, unitOfWork, thrownValue, workInProgressRootRenderLanes)) {
				workInProgressRootExitStatus = 1;
				logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current));
				workInProgress = null;
				return;
			}
		} catch (error) {
			if (null !== returnFiber) throw workInProgress = returnFiber, error;
			workInProgressRootExitStatus = 1;
			logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current));
			workInProgress = null;
			return;
		}
		if (unitOfWork.flags & 32768) {
			if (isHydrating || 1 === suspendedReason) root = !0;
			else if (workInProgressRootIsPrerendering || 0 !== (workInProgressRootRenderLanes & 536870912)) root = !1;
			else if (workInProgressRootDidSkipSuspendedSiblings = root = !0, 2 === suspendedReason || 9 === suspendedReason || 3 === suspendedReason || 6 === suspendedReason) suspendedReason = suspenseHandlerStackCursor.current, null !== suspendedReason && 13 === suspendedReason.tag && (suspendedReason.flags |= 16384);
			unwindUnitOfWork(unitOfWork, root);
		} else completeUnitOfWork(unitOfWork);
	}
	function completeUnitOfWork(unitOfWork) {
		var completedWork = unitOfWork;
		do {
			if (0 !== (completedWork.flags & 32768)) {
				unwindUnitOfWork(completedWork, workInProgressRootDidSkipSuspendedSiblings);
				return;
			}
			unitOfWork = completedWork.return;
			var next = completeWork(completedWork.alternate, completedWork, entangledRenderLanes);
			if (null !== next) {
				workInProgress = next;
				return;
			}
			completedWork = completedWork.sibling;
			if (null !== completedWork) {
				workInProgress = completedWork;
				return;
			}
			workInProgress = completedWork = unitOfWork;
		} while (null !== completedWork);
		0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 5);
	}
	function unwindUnitOfWork(unitOfWork, skipSiblings) {
		do {
			var next = unwindWork(unitOfWork.alternate, unitOfWork);
			if (null !== next) {
				next.flags &= 32767;
				workInProgress = next;
				return;
			}
			next = unitOfWork.return;
			null !== next && (next.flags |= 32768, next.subtreeFlags = 0, next.deletions = null);
			if (!skipSiblings && (unitOfWork = unitOfWork.sibling, null !== unitOfWork)) {
				workInProgress = unitOfWork;
				return;
			}
			workInProgress = unitOfWork = next;
		} while (null !== unitOfWork);
		workInProgressRootExitStatus = 6;
		workInProgress = null;
	}
	function completeRoot(root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedState) {
		root.cancelPendingCommit = null;
		do
			flushPendingEffects();
		while (0 !== pendingEffectsStatus);
		if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
		if (null !== finishedWork) {
			if (finishedWork === root.current) throw Error(formatProdErrorMessage(177));
			root === workInProgressRoot && (workInProgress = workInProgressRoot = null, workInProgressRootRenderLanes = 0);
			pendingFinishedWork = finishedWork;
			pendingEffectsRoot = root;
			pendingEffectsLanes = lanes;
			pendingPassiveTransitions = transitions;
			pendingRecoverableErrors = recoverableErrors;
			commitRoot(root, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState);
		}
	}
	function commitRoot(root, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState) {
		var remainingLanes = finishedWork.lanes | finishedWork.childLanes;
		pendingEffectsRemainingLanes = remainingLanes;
		remainingLanes |= concurrentlyUpdatedLanes;
		markRootFinished(root, lanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes);
		pendingViewTransitionEvents = null;
		(lanes & 335544064) === lanes ? (pendingTransitionTypes = claimQueuedTransitionTypes(root), spawnedLane = 10262) : (pendingTransitionTypes = null, spawnedLane = 10256);
		0 !== (finishedWork.subtreeFlags & spawnedLane) || 0 !== (finishedWork.flags & spawnedLane) ? (root.callbackNode = null, root.callbackPriority = 0, scheduleCallback$1(NormalPriority$1, function() {
			flushPassiveEffects();
			return null;
		})) : (root.callbackNode = null, root.callbackPriority = 0);
		shouldStartViewTransition = !1;
		spawnedLane = 0 !== (finishedWork.flags & 13878);
		if (0 !== (finishedWork.subtreeFlags & 13878) || spawnedLane) {
			spawnedLane = ReactSharedInternals.T;
			ReactSharedInternals.T = null;
			updatedLanes = ReactDOMSharedInternals.p;
			ReactDOMSharedInternals.p = 2;
			suspendedRetryLanes = executionContext;
			executionContext |= 4;
			try {
				commitBeforeMutationEffects(root, finishedWork, lanes);
			} finally {
				executionContext = suspendedRetryLanes, ReactDOMSharedInternals.p = updatedLanes, ReactSharedInternals.T = spawnedLane;
			}
		}
		pendingEffectsStatus = 1;
		shouldStartViewTransition ? pendingViewTransition = startViewTransition(suspendedState, root.containerInfo, pendingTransitionTypes, flushMutationEffects, flushLayoutEffects, flushAfterMutationEffects, flushSpawnedWork, flushPassiveEffects, reportViewTransitionError, null, null) : (flushMutationEffects(), flushLayoutEffects(), flushSpawnedWork());
	}
	function reportViewTransitionError(error) {
		if (0 !== pendingEffectsStatus) (0, pendingEffectsRoot.onRecoverableError)(error, { componentStack: null });
	}
	function flushAfterMutationEffects() {
		3 === pendingEffectsStatus && (pendingEffectsStatus = 0, commitAfterMutationEffectsOnFiber(pendingFinishedWork, pendingEffectsRoot), pendingEffectsStatus = 4);
	}
	function flushMutationEffects() {
		if (1 === pendingEffectsStatus) {
			pendingEffectsStatus = 0;
			var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, rootMutationHasEffect = 0 !== (finishedWork.flags & 13878);
			if (0 !== (finishedWork.subtreeFlags & 13878) || rootMutationHasEffect) {
				rootMutationHasEffect = ReactSharedInternals.T;
				ReactSharedInternals.T = null;
				var previousPriority = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				var prevExecutionContext = executionContext;
				executionContext |= 4;
				try {
					inUpdateViewTransition = rootViewTransitionAffected = !1;
					commitMutationEffectsOnFiber(finishedWork, root, lanes);
					lanes = selectionInformation;
					var curFocusedElem = getActiveElementDeep(root.containerInfo), priorFocusedElem = lanes.focusedElem, priorSelectionRange = lanes.selectionRange;
					if (curFocusedElem !== priorFocusedElem && priorFocusedElem && priorFocusedElem.ownerDocument && containsNode(priorFocusedElem.ownerDocument.documentElement, priorFocusedElem)) {
						if (null !== priorSelectionRange && hasSelectionCapabilities(priorFocusedElem)) {
							var start = priorSelectionRange.start, end = priorSelectionRange.end;
							void 0 === end && (end = start);
							if ("selectionStart" in priorFocusedElem) priorFocusedElem.selectionStart = start, priorFocusedElem.selectionEnd = Math.min(end, priorFocusedElem.value.length);
							else {
								var doc = priorFocusedElem.ownerDocument || document, win = doc && doc.defaultView || window;
								if (win.getSelection) {
									var selection = win.getSelection(), length = priorFocusedElem.textContent.length, start$jscomp$0 = Math.min(priorSelectionRange.start, length), end$jscomp$0 = void 0 === priorSelectionRange.end ? start$jscomp$0 : Math.min(priorSelectionRange.end, length);
									!selection.extend && start$jscomp$0 > end$jscomp$0 && (curFocusedElem = end$jscomp$0, end$jscomp$0 = start$jscomp$0, start$jscomp$0 = curFocusedElem);
									var startMarker = getNodeForCharacterOffset(priorFocusedElem, start$jscomp$0), endMarker = getNodeForCharacterOffset(priorFocusedElem, end$jscomp$0);
									if (startMarker && endMarker && (1 !== selection.rangeCount || selection.anchorNode !== startMarker.node || selection.anchorOffset !== startMarker.offset || selection.focusNode !== endMarker.node || selection.focusOffset !== endMarker.offset)) {
										var range = doc.createRange();
										range.setStart(startMarker.node, startMarker.offset);
										selection.removeAllRanges();
										start$jscomp$0 > end$jscomp$0 ? (selection.addRange(range), selection.extend(endMarker.node, endMarker.offset)) : (range.setEnd(endMarker.node, endMarker.offset), selection.addRange(range));
									}
								}
							}
						}
						doc = [];
						for (selection = priorFocusedElem; selection = selection.parentNode;) 1 === selection.nodeType && doc.push({
							element: selection,
							left: selection.scrollLeft,
							top: selection.scrollTop
						});
						"function" === typeof priorFocusedElem.focus && priorFocusedElem.focus();
						for (priorFocusedElem = 0; priorFocusedElem < doc.length; priorFocusedElem++) {
							var info = doc[priorFocusedElem];
							info.element.scrollLeft = info.left;
							info.element.scrollTop = info.top;
						}
					}
					_enabled = !!eventsEnabled;
					selectionInformation = eventsEnabled = null;
				} finally {
					executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootMutationHasEffect;
				}
			}
			root.current = finishedWork;
			pendingEffectsStatus = 2;
		}
	}
	function flushLayoutEffects() {
		if (2 === pendingEffectsStatus) {
			pendingEffectsStatus = 0;
			var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, rootHasLayoutEffect = 0 !== (finishedWork.flags & 8772);
			if (0 !== (finishedWork.subtreeFlags & 8772) || rootHasLayoutEffect) {
				rootHasLayoutEffect = ReactSharedInternals.T;
				ReactSharedInternals.T = null;
				var previousPriority = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				var prevExecutionContext = executionContext;
				executionContext |= 4;
				try {
					commitLayoutEffectOnFiber(root, finishedWork.alternate, finishedWork);
				} finally {
					executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootHasLayoutEffect;
				}
			}
			pendingEffectsStatus = 3;
		}
	}
	function flushSpawnedWork() {
		if (4 === pendingEffectsStatus || 3 === pendingEffectsStatus) {
			pendingEffectsStatus = 0;
			var committedViewTransition = pendingViewTransition;
			pendingViewTransition = null;
			requestPaint();
			var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, recoverableErrors = pendingRecoverableErrors, passiveSubtreeMask = (lanes & 335544064) === lanes ? 10262 : 10256;
			0 !== (finishedWork.subtreeFlags & passiveSubtreeMask) || 0 !== (finishedWork.flags & passiveSubtreeMask) ? pendingEffectsStatus = 5 : (pendingEffectsStatus = 0, pendingFinishedWork = pendingEffectsRoot = null, releaseRootPooledCache(root, root.pendingLanes));
			passiveSubtreeMask = root.pendingLanes;
			0 === passiveSubtreeMask && (legacyErrorBoundariesThatAlreadyFailed = null);
			lanesToEventPriority(lanes);
			finishedWork = finishedWork.stateNode;
			if (injectedHook && "function" === typeof injectedHook.onCommitFiberRoot) try {
				injectedHook.onCommitFiberRoot(rendererID, finishedWork, void 0, 128 === (finishedWork.current.flags & 128));
			} catch (err) {}
			if (null !== recoverableErrors) {
				finishedWork = ReactSharedInternals.T;
				passiveSubtreeMask = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				ReactSharedInternals.T = null;
				try {
					for (var onRecoverableError = root.onRecoverableError, i = 0; i < recoverableErrors.length; i++) {
						var recoverableError = recoverableErrors[i];
						onRecoverableError(recoverableError.value, { componentStack: recoverableError.stack });
					}
				} finally {
					ReactSharedInternals.T = finishedWork, ReactDOMSharedInternals.p = passiveSubtreeMask;
				}
			}
			recoverableErrors = pendingViewTransitionEvents;
			onRecoverableError = pendingTransitionTypes;
			pendingTransitionTypes = null;
			if (null !== recoverableErrors && (pendingViewTransitionEvents = null, null === onRecoverableError && (onRecoverableError = []), null !== committedViewTransition)) for (recoverableError = 0; recoverableError < recoverableErrors.length; recoverableError++) finishedWork = (0, recoverableErrors[recoverableError])(onRecoverableError), void 0 !== finishedWork && committedViewTransition.finished.finally(finishedWork);
			0 !== (pendingEffectsLanes & 3) && flushPendingEffects();
			ensureRootIsScheduled(root);
			passiveSubtreeMask = root.pendingLanes;
			0 !== (lanes & 261930) && 0 !== (passiveSubtreeMask & 42) ? root === rootWithNestedUpdates ? nestedUpdateCount++ : (nestedUpdateCount = 0, rootWithNestedUpdates = root) : (nestedUpdateCount = 0, rootWithNestedUpdates = null);
			flushSyncWorkAcrossRoots_impl(0, !1);
		}
	}
	function releaseRootPooledCache(root, remainingLanes) {
		0 === (root.pooledCacheLanes &= remainingLanes) && (remainingLanes = root.pooledCache, null != remainingLanes && (root.pooledCache = null, releaseCache(remainingLanes)));
	}
	function flushPendingEffects() {
		null !== pendingViewTransition && (pendingViewTransition.skipTransition(), pendingViewTransition = null);
		flushMutationEffects();
		flushLayoutEffects();
		flushSpawnedWork();
		return flushPassiveEffects();
	}
	function flushPassiveEffects() {
		if (5 !== pendingEffectsStatus) return !1;
		var root = pendingEffectsRoot, remainingLanes = pendingEffectsRemainingLanes;
		pendingEffectsRemainingLanes = 0;
		var renderPriority = lanesToEventPriority(pendingEffectsLanes), prevTransition = ReactSharedInternals.T, previousPriority = ReactDOMSharedInternals.p;
		try {
			ReactDOMSharedInternals.p = 32 > renderPriority ? 32 : renderPriority;
			ReactSharedInternals.T = null;
			renderPriority = pendingPassiveTransitions;
			pendingPassiveTransitions = null;
			var root$jscomp$0 = pendingEffectsRoot, lanes = pendingEffectsLanes;
			pendingEffectsStatus = 0;
			pendingFinishedWork = pendingEffectsRoot = null;
			pendingEffectsLanes = 0;
			if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(331));
			var prevExecutionContext = executionContext;
			executionContext |= 4;
			commitPassiveUnmountOnFiber(root$jscomp$0.current);
			commitPassiveMountOnFiber(root$jscomp$0, root$jscomp$0.current, lanes, renderPriority);
			executionContext = prevExecutionContext;
			flushSyncWorkAcrossRoots_impl(0, !1);
			if (injectedHook && "function" === typeof injectedHook.onPostCommitFiberRoot) try {
				injectedHook.onPostCommitFiberRoot(rendererID, root$jscomp$0);
			} catch (err) {}
			return !0;
		} finally {
			ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition, releaseRootPooledCache(root, remainingLanes);
		}
	}
	function captureCommitPhaseErrorOnRoot(rootFiber, sourceFiber, error) {
		sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
		sourceFiber = createRootErrorUpdate(rootFiber.stateNode, sourceFiber, 2);
		rootFiber = enqueueUpdate(rootFiber, sourceFiber, 2);
		null !== rootFiber && (markRootUpdated$1(rootFiber, 2), ensureRootIsScheduled(rootFiber));
	}
	function captureCommitPhaseError(sourceFiber, nearestMountedAncestor, error) {
		if (3 === sourceFiber.tag) captureCommitPhaseErrorOnRoot(sourceFiber, sourceFiber, error);
		else for (; null !== nearestMountedAncestor;) {
			if (3 === nearestMountedAncestor.tag) {
				captureCommitPhaseErrorOnRoot(nearestMountedAncestor, sourceFiber, error);
				break;
			} else if (1 === nearestMountedAncestor.tag) {
				var instance = nearestMountedAncestor.stateNode;
				if ("function" === typeof nearestMountedAncestor.type.getDerivedStateFromError || "function" === typeof instance.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(instance))) {
					sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
					error = createClassErrorUpdate(2);
					instance = enqueueUpdate(nearestMountedAncestor, error, 2);
					null !== instance && (initializeClassErrorUpdate(error, instance, nearestMountedAncestor, sourceFiber), markRootUpdated$1(instance, 2), ensureRootIsScheduled(instance));
					break;
				}
			}
			nearestMountedAncestor = nearestMountedAncestor.return;
		}
	}
	function attachPingListener(root, wakeable, lanes) {
		var pingCache = root.pingCache;
		if (null === pingCache) {
			pingCache = root.pingCache = new PossiblyWeakMap();
			var threadIDs = /* @__PURE__ */ new Set();
			pingCache.set(wakeable, threadIDs);
		} else threadIDs = pingCache.get(wakeable), void 0 === threadIDs && (threadIDs = /* @__PURE__ */ new Set(), pingCache.set(wakeable, threadIDs));
		threadIDs.has(lanes) || (workInProgressRootDidAttachPingListener = !0, threadIDs.add(lanes), root = pingSuspendedRoot.bind(null, root, wakeable, lanes), wakeable.then(root, root));
	}
	function pingSuspendedRoot(root, wakeable, pingedLanes) {
		var pingCache = root.pingCache;
		null !== pingCache && pingCache.delete(wakeable);
		root.pingedLanes |= root.suspendedLanes & pingedLanes;
		root.warmLanes &= ~pingedLanes;
		workInProgressRoot === root && (workInProgressRootRenderLanes & pingedLanes) === pingedLanes && (4 === workInProgressRootExitStatus || 3 === workInProgressRootExitStatus && (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes && 300 > now() - globalMostRecentFallbackTime ? 0 === (executionContext & 2) ? prepareFreshStack(root, 0) : workInProgressRootPingedLanes |= pingedLanes : workInProgressRootPingedLanes |= pingedLanes, workInProgressSuspendedRetryLanes === workInProgressRootRenderLanes && (workInProgressSuspendedRetryLanes = 0));
		ensureRootIsScheduled(root);
	}
	function retryTimedOutBoundary(boundaryFiber, retryLane) {
		0 === retryLane && (retryLane = claimNextRetryLane());
		boundaryFiber = enqueueConcurrentRenderForLane(boundaryFiber, retryLane);
		null !== boundaryFiber && (markRootUpdated$1(boundaryFiber, retryLane), ensureRootIsScheduled(boundaryFiber));
	}
	function retryDehydratedSuspenseBoundary(boundaryFiber) {
		var suspenseState = boundaryFiber.memoizedState, retryLane = 0;
		null !== suspenseState && (retryLane = suspenseState.retryLane);
		retryTimedOutBoundary(boundaryFiber, retryLane);
	}
	function resolveRetryWakeable(boundaryFiber, wakeable) {
		var retryLane = 0;
		switch (boundaryFiber.tag) {
			case 31:
			case 13:
				var retryCache = boundaryFiber.stateNode;
				var suspenseState = boundaryFiber.memoizedState;
				null !== suspenseState && (retryLane = suspenseState.retryLane);
				break;
			case 19:
				retryCache = boundaryFiber.stateNode;
				break;
			case 22:
				retryCache = boundaryFiber.stateNode._retryCache;
				break;
			default: throw Error(formatProdErrorMessage(314));
		}
		null !== retryCache && retryCache.delete(wakeable);
		retryTimedOutBoundary(boundaryFiber, retryLane);
	}
	function scheduleCallback$1(priorityLevel, callback) {
		return scheduleCallback$3(priorityLevel, callback);
	}
	var firstScheduledRoot = null, lastScheduledRoot = null, didScheduleMicrotask = !1, mightHavePendingSyncWork = !1, isFlushingWork = !1, currentEventTransitionLane = 0;
	function ensureRootIsScheduled(root) {
		root !== lastScheduledRoot && null === root.next && (null === lastScheduledRoot ? firstScheduledRoot = lastScheduledRoot = root : lastScheduledRoot = lastScheduledRoot.next = root);
		mightHavePendingSyncWork = !0;
		didScheduleMicrotask || (didScheduleMicrotask = !0, scheduleImmediateRootScheduleTask());
	}
	function flushSyncWorkAcrossRoots_impl(syncTransitionLanes, onlyLegacy) {
		if (!isFlushingWork && mightHavePendingSyncWork) {
			isFlushingWork = !0;
			do {
				var didPerformSomeWork = !1;
				for (var root$190 = firstScheduledRoot; null !== root$190;) {
					if (!onlyLegacy) if (0 !== syncTransitionLanes) {
						var pendingLanes = root$190.pendingLanes;
						if (0 === pendingLanes) var JSCompiler_inline_result = 0;
						else {
							var suspendedLanes = root$190.suspendedLanes, pingedLanes = root$190.pingedLanes;
							JSCompiler_inline_result = (1 << 31 - clz32(42 | syncTransitionLanes) + 1) - 1;
							JSCompiler_inline_result &= pendingLanes & ~(suspendedLanes & ~pingedLanes);
							JSCompiler_inline_result = JSCompiler_inline_result & 0xc000095 ? JSCompiler_inline_result & 0xc000095 | 1 : JSCompiler_inline_result ? JSCompiler_inline_result | 2 : 0;
						}
						0 !== JSCompiler_inline_result && (didPerformSomeWork = !0, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
					} else JSCompiler_inline_result = workInProgressRootRenderLanes, JSCompiler_inline_result = getNextLanes(root$190, root$190 === workInProgressRoot ? JSCompiler_inline_result : 0, null !== root$190.cancelPendingCommit || -1 !== root$190.timeoutHandle), 0 === (JSCompiler_inline_result & 3) || checkIfRootIsPrerendering(root$190, JSCompiler_inline_result) || (didPerformSomeWork = !0, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
					root$190 = root$190.next;
				}
			} while (didPerformSomeWork);
			isFlushingWork = !1;
		}
	}
	function processRootScheduleInImmediateTask() {
		processRootScheduleInMicrotask();
	}
	function processRootScheduleInMicrotask() {
		mightHavePendingSyncWork = didScheduleMicrotask = !1;
		var syncTransitionLanes = 0;
		0 !== currentEventTransitionLane && shouldAttemptEagerTransition() && (syncTransitionLanes = currentEventTransitionLane);
		for (var currentTime = now(), prev = null, root = firstScheduledRoot; null !== root;) {
			var next = root.next, nextLanes = scheduleTaskForRootDuringMicrotask(root, currentTime);
			if (0 === nextLanes) root.next = null, null === prev ? firstScheduledRoot = next : prev.next = next, null === next && (lastScheduledRoot = prev);
			else if (prev = root, 0 !== syncTransitionLanes || 0 !== (nextLanes & 3)) mightHavePendingSyncWork = !0;
			root = next;
		}
		0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus || flushSyncWorkAcrossRoots_impl(syncTransitionLanes, !1);
		0 !== currentEventTransitionLane && (currentEventTransitionLane = 0);
	}
	function scheduleTaskForRootDuringMicrotask(root, currentTime) {
		for (var suspendedLanes = root.suspendedLanes, pingedLanes = root.pingedLanes, expirationTimes = root.expirationTimes, lanes = root.pendingLanes & -62914561; 0 < lanes;) {
			var index$5 = 31 - clz32(lanes), lane = 1 << index$5, expirationTime = expirationTimes[index$5];
			if (-1 === expirationTime) {
				if (0 === (lane & suspendedLanes) || 0 !== (lane & pingedLanes)) expirationTimes[index$5] = computeExpirationTime(lane, currentTime);
			} else expirationTime <= currentTime && (root.expiredLanes |= lane);
			lanes &= ~lane;
		}
		currentTime = workInProgressRoot;
		suspendedLanes = workInProgressRootRenderLanes;
		suspendedLanes = getNextLanes(root, root === currentTime ? suspendedLanes : 0, null !== root.cancelPendingCommit || -1 !== root.timeoutHandle);
		pingedLanes = root.callbackNode;
		if (0 === suspendedLanes || root === currentTime && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root.cancelPendingCommit) return null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes), root.callbackNode = null, root.callbackPriority = 0;
		if (0 === (suspendedLanes & 3) || checkIfRootIsPrerendering(root, suspendedLanes)) {
			currentTime = suspendedLanes & -suspendedLanes;
			if (currentTime === root.callbackPriority) return currentTime;
			null !== pingedLanes && cancelCallback$1(pingedLanes);
			switch (lanesToEventPriority(suspendedLanes)) {
				case 2:
				case 8:
					suspendedLanes = UserBlockingPriority;
					break;
				case 32:
					suspendedLanes = NormalPriority$1;
					break;
				case 268435456:
					suspendedLanes = IdlePriority;
					break;
				default: suspendedLanes = NormalPriority$1;
			}
			pingedLanes = performWorkOnRootViaSchedulerTask.bind(null, root);
			suspendedLanes = scheduleCallback$3(suspendedLanes, pingedLanes);
			root.callbackPriority = currentTime;
			root.callbackNode = suspendedLanes;
			return currentTime;
		}
		null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes);
		root.callbackPriority = 2;
		root.callbackNode = null;
		return 2;
	}
	function performWorkOnRootViaSchedulerTask(root, didTimeout) {
		if (0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus) return root.callbackNode = null, root.callbackPriority = 0, null;
		var originalCallbackNode = root.callbackNode;
		if (flushPendingEffects() && root.callbackNode !== originalCallbackNode) return null;
		var workInProgressRootRenderLanes$jscomp$0 = workInProgressRootRenderLanes;
		workInProgressRootRenderLanes$jscomp$0 = getNextLanes(root, root === workInProgressRoot ? workInProgressRootRenderLanes$jscomp$0 : 0, null !== root.cancelPendingCommit || -1 !== root.timeoutHandle);
		if (0 === workInProgressRootRenderLanes$jscomp$0) return null;
		performWorkOnRoot(root, workInProgressRootRenderLanes$jscomp$0, didTimeout);
		scheduleTaskForRootDuringMicrotask(root, now());
		return null != root.callbackNode && root.callbackNode === originalCallbackNode ? performWorkOnRootViaSchedulerTask.bind(null, root) : null;
	}
	function performSyncWorkOnRoot(root, lanes) {
		if (flushPendingEffects()) return null;
		performWorkOnRoot(root, lanes, !0);
	}
	function scheduleImmediateRootScheduleTask() {
		scheduleMicrotask(function() {
			0 !== (executionContext & 6) ? scheduleCallback$3(ImmediatePriority, processRootScheduleInImmediateTask) : processRootScheduleInMicrotask();
		});
	}
	function requestTransitionLane() {
		if (0 === currentEventTransitionLane) {
			var actionScopeLane = currentEntangledLane;
			0 === actionScopeLane && (actionScopeLane = nextTransitionUpdateLane, nextTransitionUpdateLane <<= 1, 0 === (nextTransitionUpdateLane & 261888) && (nextTransitionUpdateLane = 256));
			currentEventTransitionLane = actionScopeLane;
		}
		return currentEventTransitionLane;
	}
	function coerceFormActionProp(actionProp) {
		return null == actionProp || "symbol" === typeof actionProp || "boolean" === typeof actionProp ? null : "function" === typeof actionProp ? actionProp : sanitizeURL(actionProp);
	}
	function extractEvents$1(dispatchQueue, domEventName, maybeTargetInst, nativeEvent, nativeEventTarget) {
		if ("submit" === domEventName && maybeTargetInst && maybeTargetInst.stateNode === nativeEventTarget) {
			var action = coerceFormActionProp((nativeEventTarget[internalPropsKey] || null).action), submitter = nativeEvent.submitter;
			submitter && (domEventName = (domEventName = submitter[internalPropsKey] || null) ? coerceFormActionProp(domEventName.formAction) : submitter.getAttribute("formAction"), null !== domEventName && (action = domEventName, submitter = null));
			var event = new SyntheticEvent("action", "action", null, nativeEvent, nativeEventTarget);
			dispatchQueue.push({
				event,
				listeners: [{
					instance: null,
					listener: function() {
						if (nativeEvent.defaultPrevented) {
							if (0 !== currentEventTransitionLane) {
								var formData = new FormData(nativeEventTarget, submitter);
								startHostTransition(maybeTargetInst, {
									pending: !0,
									data: formData,
									method: nativeEventTarget.method,
									action
								}, null, formData);
							}
						} else "function" === typeof action && (event.preventDefault(), formData = new FormData(nativeEventTarget, submitter), startHostTransition(maybeTargetInst, {
							pending: !0,
							data: formData,
							method: nativeEventTarget.method,
							action
						}, action, formData));
					},
					currentTarget: nativeEventTarget
				}]
			});
		}
	}
	for (var i$jscomp$inline_1667 = 0; i$jscomp$inline_1667 < simpleEventPluginEvents.length; i$jscomp$inline_1667++) {
		var eventName$jscomp$inline_1668 = simpleEventPluginEvents[i$jscomp$inline_1667];
		registerSimpleEvent(eventName$jscomp$inline_1668.toLowerCase(), "on" + (eventName$jscomp$inline_1668[0].toUpperCase() + eventName$jscomp$inline_1668.slice(1)));
	}
	registerSimpleEvent(ANIMATION_END, "onAnimationEnd");
	registerSimpleEvent(ANIMATION_ITERATION, "onAnimationIteration");
	registerSimpleEvent(ANIMATION_START, "onAnimationStart");
	registerSimpleEvent("dblclick", "onDoubleClick");
	registerSimpleEvent("focusin", "onFocus");
	registerSimpleEvent("focusout", "onBlur");
	registerSimpleEvent(TRANSITION_RUN, "onTransitionRun");
	registerSimpleEvent(TRANSITION_START, "onTransitionStart");
	registerSimpleEvent(TRANSITION_CANCEL, "onTransitionCancel");
	registerSimpleEvent(TRANSITION_END, "onTransitionEnd");
	registerDirectEvent("onMouseEnter", ["mouseout", "mouseover"]);
	registerDirectEvent("onMouseLeave", ["mouseout", "mouseover"]);
	registerDirectEvent("onPointerEnter", ["pointerout", "pointerover"]);
	registerDirectEvent("onPointerLeave", ["pointerout", "pointerover"]);
	registerTwoPhaseEvent("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
	registerTwoPhaseEvent("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
	registerTwoPhaseEvent("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]);
	registerTwoPhaseEvent("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
	registerTwoPhaseEvent("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
	registerTwoPhaseEvent("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var mediaEventTypes = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), nonDelegatedEvents = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(mediaEventTypes));
	function processDispatchQueue(dispatchQueue, eventSystemFlags) {
		eventSystemFlags = 0 !== (eventSystemFlags & 4);
		for (var i = 0; i < dispatchQueue.length; i++) {
			var _dispatchQueue$i = dispatchQueue[i], event = _dispatchQueue$i.event;
			_dispatchQueue$i = _dispatchQueue$i.listeners;
			a: {
				var previousInstance = void 0;
				if (eventSystemFlags) for (var i$jscomp$0 = _dispatchQueue$i.length - 1; 0 <= i$jscomp$0; i$jscomp$0--) {
					var _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0], instance = _dispatchListeners$i.instance, currentTarget = _dispatchListeners$i.currentTarget;
					_dispatchListeners$i = _dispatchListeners$i.listener;
					if (instance !== previousInstance && event.isPropagationStopped()) break a;
					previousInstance = _dispatchListeners$i;
					event.currentTarget = currentTarget;
					try {
						previousInstance(event);
					} catch (error) {
						reportGlobalError(error);
					}
					event.currentTarget = null;
					previousInstance = instance;
				}
				else for (i$jscomp$0 = 0; i$jscomp$0 < _dispatchQueue$i.length; i$jscomp$0++) {
					_dispatchListeners$i = _dispatchQueue$i[i$jscomp$0];
					instance = _dispatchListeners$i.instance;
					currentTarget = _dispatchListeners$i.currentTarget;
					_dispatchListeners$i = _dispatchListeners$i.listener;
					if (instance !== previousInstance && event.isPropagationStopped()) break a;
					previousInstance = _dispatchListeners$i;
					event.currentTarget = currentTarget;
					try {
						previousInstance(event);
					} catch (error) {
						reportGlobalError(error);
					}
					event.currentTarget = null;
					previousInstance = instance;
				}
			}
		}
	}
	function listenToNonDelegatedEvent(domEventName, targetElement) {
		var JSCompiler_inline_result = targetElement[internalEventHandlersKey];
		void 0 === JSCompiler_inline_result && (JSCompiler_inline_result = targetElement[internalEventHandlersKey] = /* @__PURE__ */ new Set());
		var listenerSetKey = domEventName + "__bubble";
		JSCompiler_inline_result.has(listenerSetKey) || (addTrappedEventListener(targetElement, domEventName, 2, !1), JSCompiler_inline_result.add(listenerSetKey));
	}
	function listenToNativeEvent(domEventName, isCapturePhaseListener, target) {
		var eventSystemFlags = 0;
		isCapturePhaseListener && (eventSystemFlags |= 4);
		addTrappedEventListener(target, domEventName, eventSystemFlags, isCapturePhaseListener);
	}
	var listeningMarker = "_reactListening" + Math.random().toString(36).slice(2);
	function listenToAllSupportedEvents(rootContainerElement) {
		if (!rootContainerElement[listeningMarker]) {
			rootContainerElement[listeningMarker] = !0;
			allNativeEvents.forEach(function(domEventName) {
				"selectionchange" !== domEventName && (nonDelegatedEvents.has(domEventName) || listenToNativeEvent(domEventName, !1, rootContainerElement), listenToNativeEvent(domEventName, !0, rootContainerElement));
			});
			var ownerDocument = 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
			null === ownerDocument || ownerDocument[listeningMarker] || (ownerDocument[listeningMarker] = !0, listenToNativeEvent("selectionchange", !1, ownerDocument));
		}
	}
	function addTrappedEventListener(targetContainer, domEventName, eventSystemFlags, isCapturePhaseListener) {
		switch (getEventPriority(domEventName)) {
			case 2:
				var listenerWrapper = dispatchDiscreteEvent;
				break;
			case 8:
				listenerWrapper = dispatchContinuousEvent;
				break;
			default: listenerWrapper = dispatchEvent;
		}
		eventSystemFlags = listenerWrapper.bind(null, domEventName, eventSystemFlags, targetContainer);
		listenerWrapper = void 0;
		!passiveBrowserEventsSupported || "touchstart" !== domEventName && "touchmove" !== domEventName && "wheel" !== domEventName || (listenerWrapper = !0);
		isCapturePhaseListener ? void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
			capture: !0,
			passive: listenerWrapper
		}) : targetContainer.addEventListener(domEventName, eventSystemFlags, !0) : void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, { passive: listenerWrapper }) : targetContainer.addEventListener(domEventName, eventSystemFlags, !1);
	}
	function dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, targetInst$jscomp$0, targetContainer) {
		var ancestorInst = targetInst$jscomp$0;
		if (0 === (eventSystemFlags & 1) && 0 === (eventSystemFlags & 2) && null !== targetInst$jscomp$0) a: for (;;) {
			if (null === targetInst$jscomp$0) return;
			var nodeTag = targetInst$jscomp$0.tag;
			if (3 === nodeTag || 4 === nodeTag) {
				var container = targetInst$jscomp$0.stateNode.containerInfo;
				if (container === targetContainer) break;
				if (4 === nodeTag) for (nodeTag = targetInst$jscomp$0.return; null !== nodeTag;) {
					var grandTag = nodeTag.tag;
					if ((3 === grandTag || 4 === grandTag) && nodeTag.stateNode.containerInfo === targetContainer) return;
					nodeTag = nodeTag.return;
				}
				for (; null !== container;) {
					nodeTag = getClosestInstanceFromNode(container);
					if (null === nodeTag) return;
					grandTag = nodeTag.tag;
					if (5 === grandTag || 6 === grandTag || 26 === grandTag || 27 === grandTag) {
						targetInst$jscomp$0 = ancestorInst = nodeTag;
						continue a;
					}
					container = container.parentNode;
				}
			}
			targetInst$jscomp$0 = targetInst$jscomp$0.return;
		}
		batchedUpdates$1(function() {
			var targetInst = ancestorInst, nativeEventTarget = getEventTarget(nativeEvent), dispatchQueue = [];
			a: {
				var reactName = topLevelEventsToReactNames.get(domEventName);
				if (void 0 !== reactName) {
					var SyntheticEventCtor = SyntheticEvent, reactEventType = domEventName;
					switch (domEventName) {
						case "keypress": if (0 === getEventCharCode(nativeEvent)) break a;
						case "keydown":
						case "keyup":
							SyntheticEventCtor = SyntheticKeyboardEvent;
							break;
						case "focusin":
							reactEventType = "focus";
							SyntheticEventCtor = SyntheticFocusEvent;
							break;
						case "focusout":
							reactEventType = "blur";
							SyntheticEventCtor = SyntheticFocusEvent;
							break;
						case "beforeblur":
						case "afterblur":
							SyntheticEventCtor = SyntheticFocusEvent;
							break;
						case "click": if (2 === nativeEvent.button) break a;
						case "auxclick":
						case "dblclick":
						case "mousedown":
						case "mousemove":
						case "mouseup":
						case "mouseout":
						case "mouseover":
						case "contextmenu":
							SyntheticEventCtor = SyntheticMouseEvent;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							SyntheticEventCtor = SyntheticDragEvent;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							SyntheticEventCtor = SyntheticTouchEvent;
							break;
						case ANIMATION_END:
						case ANIMATION_ITERATION:
						case ANIMATION_START:
							SyntheticEventCtor = SyntheticAnimationEvent;
							break;
						case TRANSITION_END:
							SyntheticEventCtor = SyntheticTransitionEvent;
							break;
						case "scroll":
						case "scrollend":
							SyntheticEventCtor = SyntheticUIEvent;
							break;
						case "wheel":
							SyntheticEventCtor = SyntheticWheelEvent;
							break;
						case "copy":
						case "cut":
						case "paste":
							SyntheticEventCtor = SyntheticClipboardEvent;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							SyntheticEventCtor = SyntheticPointerEvent;
							break;
						case "submit":
							SyntheticEventCtor = SyntheticSubmitEvent;
							break;
						case "toggle":
						case "beforetoggle": SyntheticEventCtor = SyntheticToggleEvent;
					}
					var inCapturePhase = 0 !== (eventSystemFlags & 4), accumulateTargetOnly = !inCapturePhase && ("scroll" === domEventName || "scrollend" === domEventName), reactEventName = inCapturePhase ? null !== reactName ? reactName + "Capture" : null : reactName;
					inCapturePhase = [];
					for (var instance = targetInst, lastHostComponent; null !== instance;) {
						var _instance = instance;
						lastHostComponent = _instance.stateNode;
						_instance = _instance.tag;
						5 !== _instance && 26 !== _instance && 27 !== _instance || null === lastHostComponent || null === reactEventName || (_instance = getListener(instance, reactEventName), null != _instance && inCapturePhase.push(createDispatchListener(instance, _instance, lastHostComponent)));
						if (accumulateTargetOnly) break;
						instance = instance.return;
					}
					0 < inCapturePhase.length && (reactName = new SyntheticEventCtor(reactName, reactEventType, null, nativeEvent, nativeEventTarget), dispatchQueue.push({
						event: reactName,
						listeners: inCapturePhase
					}));
				}
			}
			if (0 === (eventSystemFlags & 7)) {
				a: {
					SyntheticEventCtor = "mouseover" === domEventName || "pointerover" === domEventName;
					reactName = "mouseout" === domEventName || "pointerout" === domEventName;
					if (SyntheticEventCtor && nativeEvent !== currentReplayingEvent && (reactEventType = nativeEvent.relatedTarget || nativeEvent.fromElement) && (getClosestInstanceFromNode(reactEventType) || reactEventType[internalContainerInstanceKey])) break a;
					if (reactName || SyntheticEventCtor) {
						reactEventType = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget : (SyntheticEventCtor = nativeEventTarget.ownerDocument) ? SyntheticEventCtor.defaultView || SyntheticEventCtor.parentWindow : window;
						if (reactName) {
							if (SyntheticEventCtor = nativeEvent.relatedTarget || nativeEvent.toElement, reactName = targetInst, SyntheticEventCtor = SyntheticEventCtor ? getClosestInstanceFromNode(SyntheticEventCtor) : null, null !== SyntheticEventCtor && (accumulateTargetOnly = getNearestMountedFiber(SyntheticEventCtor), inCapturePhase = SyntheticEventCtor.tag, SyntheticEventCtor !== accumulateTargetOnly || 5 !== inCapturePhase && 27 !== inCapturePhase && 6 !== inCapturePhase)) SyntheticEventCtor = null;
						} else reactName = null, SyntheticEventCtor = targetInst;
						if (reactName !== SyntheticEventCtor) {
							inCapturePhase = SyntheticMouseEvent;
							_instance = "onMouseLeave";
							reactEventName = "onMouseEnter";
							instance = "mouse";
							if ("pointerout" === domEventName || "pointerover" === domEventName) inCapturePhase = SyntheticPointerEvent, _instance = "onPointerLeave", reactEventName = "onPointerEnter", instance = "pointer";
							accumulateTargetOnly = null == reactName ? reactEventType : getNodeFromInstance(reactName);
							lastHostComponent = null == SyntheticEventCtor ? reactEventType : getNodeFromInstance(SyntheticEventCtor);
							reactEventType = new inCapturePhase(_instance, instance + "leave", reactName, nativeEvent, nativeEventTarget);
							reactEventType.target = accumulateTargetOnly;
							reactEventType.relatedTarget = lastHostComponent;
							_instance = null;
							getClosestInstanceFromNode(nativeEventTarget) === targetInst && (inCapturePhase = new inCapturePhase(reactEventName, instance + "enter", SyntheticEventCtor, nativeEvent, nativeEventTarget), inCapturePhase.target = lastHostComponent, inCapturePhase.relatedTarget = accumulateTargetOnly, _instance = inCapturePhase);
							accumulateTargetOnly = _instance;
							inCapturePhase = reactName && SyntheticEventCtor ? getLowestCommonAncestor(reactName, SyntheticEventCtor, getParent) : null;
							null !== reactName && accumulateEnterLeaveListenersForEvent(dispatchQueue, reactEventType, reactName, inCapturePhase, !1);
							null !== SyntheticEventCtor && null !== accumulateTargetOnly && accumulateEnterLeaveListenersForEvent(dispatchQueue, accumulateTargetOnly, SyntheticEventCtor, inCapturePhase, !0);
						}
					}
				}
				a: {
					reactName = targetInst ? getNodeFromInstance(targetInst) : window;
					SyntheticEventCtor = reactName.nodeName && reactName.nodeName.toLowerCase();
					if ("select" === SyntheticEventCtor || "input" === SyntheticEventCtor && "file" === reactName.type) var getTargetInstFunc = getTargetInstForChangeEvent;
					else if (isTextInputElement(reactName)) if (isInputEventSupported) getTargetInstFunc = getTargetInstForInputOrChangeEvent;
					else {
						getTargetInstFunc = getTargetInstForInputEventPolyfill;
						var handleEventFunc = handleEventsForInputEventPolyfill;
					}
					else SyntheticEventCtor = reactName.nodeName, !SyntheticEventCtor || "input" !== SyntheticEventCtor.toLowerCase() || "checkbox" !== reactName.type && "radio" !== reactName.type ? targetInst && isCustomElement(targetInst.elementType) && (getTargetInstFunc = getTargetInstForChangeEvent) : getTargetInstFunc = getTargetInstForClickEvent;
					if (getTargetInstFunc && (getTargetInstFunc = getTargetInstFunc(domEventName, targetInst))) {
						createAndAccumulateChangeEvent(dispatchQueue, getTargetInstFunc, nativeEvent, nativeEventTarget);
						break a;
					}
					handleEventFunc && handleEventFunc(domEventName, reactName, targetInst);
				}
				handleEventFunc = targetInst ? getNodeFromInstance(targetInst) : window;
				switch (domEventName) {
					case "focusin":
						if (isTextInputElement(handleEventFunc) || "true" === handleEventFunc.contentEditable) activeElement = handleEventFunc, activeElementInst = targetInst, lastSelection = null;
						break;
					case "focusout":
						lastSelection = activeElementInst = activeElement = null;
						break;
					case "mousedown":
						mouseDown = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						mouseDown = !1;
						constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
						break;
					case "selectionchange": if (skipSelectionChangeEvent) break;
					case "keydown":
					case "keyup": constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
				}
				var fallbackData;
				if (canUseCompositionEvent) b: {
					switch (domEventName) {
						case "compositionstart":
							var eventType = "onCompositionStart";
							break b;
						case "compositionend":
							eventType = "onCompositionEnd";
							break b;
						case "compositionupdate":
							eventType = "onCompositionUpdate";
							break b;
					}
					eventType = void 0;
				}
				else isComposing ? isFallbackCompositionEnd(domEventName, nativeEvent) && (eventType = "onCompositionEnd") : "keydown" === domEventName && 229 === nativeEvent.keyCode && (eventType = "onCompositionStart");
				eventType && (useFallbackCompositionData && "ko" !== nativeEvent.locale && (isComposing || "onCompositionStart" !== eventType ? "onCompositionEnd" === eventType && isComposing && (fallbackData = getData()) : (root = nativeEventTarget, startText = "value" in root ? root.value : root.textContent, isComposing = !0)), handleEventFunc = accumulateTwoPhaseListeners(targetInst, eventType), 0 < handleEventFunc.length && (eventType = new SyntheticCompositionEvent(eventType, domEventName, null, nativeEvent, nativeEventTarget), dispatchQueue.push({
					event: eventType,
					listeners: handleEventFunc
				}), fallbackData ? eventType.data = fallbackData : (fallbackData = getDataFromCustomEvent(nativeEvent), null !== fallbackData && (eventType.data = fallbackData))));
				if (fallbackData = canUseTextInputEvent ? getNativeBeforeInputChars(domEventName, nativeEvent) : getFallbackBeforeInputChars(domEventName, nativeEvent)) eventType = accumulateTwoPhaseListeners(targetInst, "onBeforeInput"), 0 < eventType.length && (handleEventFunc = new SyntheticCompositionEvent("onBeforeInput", "beforeinput", null, nativeEvent, nativeEventTarget), dispatchQueue.push({
					event: handleEventFunc,
					listeners: eventType
				}), handleEventFunc.data = fallbackData);
				extractEvents$1(dispatchQueue, domEventName, targetInst, nativeEvent, nativeEventTarget);
			}
			processDispatchQueue(dispatchQueue, eventSystemFlags);
		});
	}
	function createDispatchListener(instance, listener, currentTarget) {
		return {
			instance,
			listener,
			currentTarget
		};
	}
	function accumulateTwoPhaseListeners(targetFiber, reactName) {
		for (var captureName = reactName + "Capture", listeners = []; null !== targetFiber;) {
			var _instance2 = targetFiber, stateNode = _instance2.stateNode;
			_instance2 = _instance2.tag;
			5 !== _instance2 && 26 !== _instance2 && 27 !== _instance2 || null === stateNode || (_instance2 = getListener(targetFiber, captureName), null != _instance2 && listeners.unshift(createDispatchListener(targetFiber, _instance2, stateNode)), _instance2 = getListener(targetFiber, reactName), null != _instance2 && listeners.push(createDispatchListener(targetFiber, _instance2, stateNode)));
			if (3 === targetFiber.tag) return listeners;
			targetFiber = targetFiber.return;
		}
		return [];
	}
	function getParent(inst) {
		if (null === inst) return null;
		do
			inst = inst.return;
		while (inst && 5 !== inst.tag && 27 !== inst.tag);
		return inst ? inst : null;
	}
	function accumulateEnterLeaveListenersForEvent(dispatchQueue, event, target, common, inCapturePhase) {
		for (var registrationName = event._reactName, listeners = []; null !== target && target !== common;) {
			var _instance3 = target, alternate = _instance3.alternate, stateNode = _instance3.stateNode;
			_instance3 = _instance3.tag;
			if (null !== alternate && alternate === common) break;
			5 !== _instance3 && 26 !== _instance3 && 27 !== _instance3 || null === stateNode || (alternate = stateNode, inCapturePhase ? (stateNode = getListener(target, registrationName), null != stateNode && listeners.unshift(createDispatchListener(target, stateNode, alternate))) : inCapturePhase || (stateNode = getListener(target, registrationName), null != stateNode && listeners.push(createDispatchListener(target, stateNode, alternate))));
			target = target.return;
		}
		0 !== listeners.length && dispatchQueue.push({
			event,
			listeners
		});
	}
	var NORMALIZE_NEWLINES_REGEX = /\r\n?/g, NORMALIZE_NULL_AND_REPLACEMENT_REGEX = /\u0000|\uFFFD/g;
	function normalizeMarkupForTextOrAttribute(markup) {
		return ("string" === typeof markup ? markup : "" + markup).replace(NORMALIZE_NEWLINES_REGEX, "\n").replace(NORMALIZE_NULL_AND_REPLACEMENT_REGEX, "");
	}
	function checkForUnmatchedText(serverText, clientText) {
		clientText = normalizeMarkupForTextOrAttribute(clientText);
		return normalizeMarkupForTextOrAttribute(serverText) === clientText ? !0 : !1;
	}
	function setProp(domElement, tag, key, value, props, prevValue) {
		switch (key) {
			case "children":
				if ("string" === typeof value) "body" === tag || "textarea" === tag && "" === value || setTextContent(domElement, value);
				else if ("number" === typeof value || "bigint" === typeof value) "body" !== tag && setTextContent(domElement, "" + value);
				else return;
				break;
			case "className":
				setValueForKnownAttribute(domElement, "class", value);
				break;
			case "tabIndex":
				setValueForKnownAttribute(domElement, "tabindex", value);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				setValueForKnownAttribute(domElement, key, value);
				break;
			case "style":
				setValueForStyles(domElement, value, prevValue);
				return;
			case "data": if ("object" !== tag) {
				setValueForKnownAttribute(domElement, "data", value);
				break;
			}
			case "src":
			case "href":
				if ("" === value && ("a" !== tag || "href" !== key)) {
					domElement.removeAttribute(key);
					break;
				}
				if (null == value || "function" === typeof value || "symbol" === typeof value || "boolean" === typeof value) {
					domElement.removeAttribute(key);
					break;
				}
				value = sanitizeURL(value);
				domElement.setAttribute(key, value);
				break;
			case "action":
			case "formAction":
				if ("function" === typeof value) {
					domElement.setAttribute(key, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				} else "function" === typeof prevValue && ("formAction" === key ? ("input" !== tag && setProp(domElement, tag, "name", props.name, props, null), setProp(domElement, tag, "formEncType", props.formEncType, props, null), setProp(domElement, tag, "formMethod", props.formMethod, props, null), setProp(domElement, tag, "formTarget", props.formTarget, props, null)) : (setProp(domElement, tag, "encType", props.encType, props, null), setProp(domElement, tag, "method", props.method, props, null), setProp(domElement, tag, "target", props.target, props, null)));
				if (null == value || "symbol" === typeof value || "boolean" === typeof value) {
					domElement.removeAttribute(key);
					break;
				}
				value = sanitizeURL(value);
				domElement.setAttribute(key, value);
				break;
			case "onClick":
				null != value && (domElement.onclick = noop$1);
				return;
			case "onScroll":
				null != value && listenToNonDelegatedEvent("scroll", domElement);
				return;
			case "onScrollEnd":
				null != value && listenToNonDelegatedEvent("scrollend", domElement);
				return;
			case "dangerouslySetInnerHTML":
				if (null != value) {
					if ("object" !== typeof value || !("__html" in value)) throw Error(formatProdErrorMessage(61));
					key = value.__html;
					if (null != key) {
						if (null != props.children) throw Error(formatProdErrorMessage(60));
						(null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
					}
				}
				break;
			case "multiple":
				domElement.multiple = value && "function" !== typeof value && "symbol" !== typeof value;
				break;
			case "muted":
				domElement.muted = value && "function" !== typeof value && "symbol" !== typeof value;
				break;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "defaultValue":
			case "defaultChecked":
			case "innerHTML":
			case "ref": break;
			case "autoFocus": break;
			case "xlinkHref":
				if (null == value || "function" === typeof value || "boolean" === typeof value || "symbol" === typeof value) {
					domElement.removeAttribute("xlink:href");
					break;
				}
				key = sanitizeURL(value);
				domElement.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", key);
				break;
			case "contentEditable":
			case "spellCheck":
			case "draggable":
			case "value":
			case "autoReverse":
			case "externalResourcesRequired":
			case "focusable":
			case "preserveAlpha":
				null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
				break;
			case "inert":
			case "allowFullScreen":
			case "async":
			case "autoPlay":
			case "controls":
			case "credentialless":
			case "default":
			case "defer":
			case "disabled":
			case "disablePictureInPicture":
			case "disableRemotePlayback":
			case "formNoValidate":
			case "hidden":
			case "loop":
			case "noModule":
			case "noValidate":
			case "open":
			case "playsInline":
			case "readOnly":
			case "required":
			case "reversed":
			case "scoped":
			case "seamless":
			case "itemScope":
				value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, "") : domElement.removeAttribute(key);
				break;
			case "capture":
			case "download":
				!0 === value ? domElement.setAttribute(key, "") : !1 !== value && null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
				break;
			case "cols":
			case "rows":
			case "size":
			case "span":
				null != value && "function" !== typeof value && "symbol" !== typeof value && !isNaN(value) && 1 <= value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
				break;
			case "rowSpan":
			case "start":
				null == value || "function" === typeof value || "symbol" === typeof value || isNaN(value) ? domElement.removeAttribute(key) : domElement.setAttribute(key, value);
				break;
			case "popover":
				listenToNonDelegatedEvent("beforetoggle", domElement);
				listenToNonDelegatedEvent("toggle", domElement);
				setValueForAttribute(domElement, "popover", value);
				break;
			case "xlinkActuate":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:actuate", value);
				break;
			case "xlinkArcrole":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:arcrole", value);
				break;
			case "xlinkRole":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:role", value);
				break;
			case "xlinkShow":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:show", value);
				break;
			case "xlinkTitle":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:title", value);
				break;
			case "xlinkType":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:type", value);
				break;
			case "xmlBase":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:base", value);
				break;
			case "xmlLang":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:lang", value);
				break;
			case "xmlSpace":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:space", value);
				break;
			case "is":
				setValueForAttribute(domElement, "is", value);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < key.length) || "o" !== key[0] && "O" !== key[0] || "n" !== key[1] && "N" !== key[1]) key = aliases.get(key) || key, setValueForAttribute(domElement, key, value);
			else return;
		}
		viewTransitionMutationContext = !0;
	}
	function setPropOnCustomElement(domElement, tag, key, value, props, prevValue) {
		switch (key) {
			case "style":
				setValueForStyles(domElement, value, prevValue);
				return;
			case "dangerouslySetInnerHTML":
				if (null != value) {
					if ("object" !== typeof value || !("__html" in value)) throw Error(formatProdErrorMessage(61));
					key = value.__html;
					if (null != key) {
						if (null != props.children) throw Error(formatProdErrorMessage(60));
						(null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
					}
				}
				break;
			case "children":
				if ("string" === typeof value) setTextContent(domElement, value);
				else if ("number" === typeof value || "bigint" === typeof value) setTextContent(domElement, "" + value);
				else return;
				break;
			case "onScroll":
				null != value && listenToNonDelegatedEvent("scroll", domElement);
				return;
			case "onScrollEnd":
				null != value && listenToNonDelegatedEvent("scrollend", domElement);
				return;
			case "onClick":
				null != value && (domElement.onclick = noop$1);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref": return;
			case "innerText":
			case "textContent": return;
			default:
				if (!registrationNameDependencies.hasOwnProperty(key)) a: {
					if ("o" === key[0] && "n" === key[1] && (props = key.endsWith("Capture"), prevValue = key.slice(2, props ? key.length - 7 : void 0), tag = domElement[internalPropsKey] || null, tag = null != tag ? tag[key] : null, "function" === typeof tag && domElement.removeEventListener(prevValue, tag, props), "function" === typeof value)) {
						"function" !== typeof tag && null !== tag && (key in domElement ? domElement[key] = null : domElement.hasAttribute(key) && domElement.removeAttribute(key));
						domElement.addEventListener(prevValue, value, props);
						break a;
					}
					viewTransitionMutationContext = !0;
					key in domElement ? domElement[key] = value : !0 === value ? domElement.setAttribute(key, "") : setValueForAttribute(domElement, key, value);
				}
				return;
		}
		viewTransitionMutationContext = !0;
	}
	function setInitialProperties(domElement, tag, props) {
		switch (tag) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "img":
				listenToNonDelegatedEvent("error", domElement);
				listenToNonDelegatedEvent("load", domElement);
				var hasSrc = !1, hasSrcSet = !1, propKey;
				for (propKey in props) if (props.hasOwnProperty(propKey)) {
					var propValue = props[propKey];
					if (null != propValue) switch (propKey) {
						case "src":
							hasSrc = !0;
							break;
						case "srcSet":
							hasSrcSet = !0;
							break;
						case "children":
						case "dangerouslySetInnerHTML": throw Error(formatProdErrorMessage(137, tag));
						default: setProp(domElement, tag, propKey, propValue, props, null);
					}
				}
				hasSrcSet && setProp(domElement, tag, "srcSet", props.srcSet, props, null);
				hasSrc && setProp(domElement, tag, "src", props.src, props, null);
				return;
			case "input":
				listenToNonDelegatedEvent("invalid", domElement);
				var defaultValue = propKey = propValue = hasSrcSet = null, checked = null, defaultChecked = null;
				for (hasSrc in props) if (props.hasOwnProperty(hasSrc)) {
					var propValue$204 = props[hasSrc];
					if (null != propValue$204) switch (hasSrc) {
						case "name":
							hasSrcSet = propValue$204;
							break;
						case "type":
							propValue = propValue$204;
							break;
						case "checked":
							checked = propValue$204;
							break;
						case "defaultChecked":
							defaultChecked = propValue$204;
							break;
						case "value":
							propKey = propValue$204;
							break;
						case "defaultValue":
							defaultValue = propValue$204;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (null != propValue$204) throw Error(formatProdErrorMessage(137, tag));
							break;
						default: setProp(domElement, tag, hasSrc, propValue$204, props, null);
					}
				}
				initInput(domElement, propKey, defaultValue, checked, defaultChecked, propValue, hasSrcSet, !1);
				return;
			case "select":
				listenToNonDelegatedEvent("invalid", domElement);
				hasSrc = propValue = propKey = null;
				for (hasSrcSet in props) if (props.hasOwnProperty(hasSrcSet) && (defaultValue = props[hasSrcSet], null != defaultValue)) switch (hasSrcSet) {
					case "value":
						propKey = defaultValue;
						break;
					case "defaultValue":
						propValue = defaultValue;
						break;
					case "multiple": hasSrc = defaultValue;
					default: setProp(domElement, tag, hasSrcSet, defaultValue, props, null);
				}
				tag = propKey;
				props = propValue;
				domElement.multiple = !!hasSrc;
				null != tag ? updateOptions(domElement, !!hasSrc, tag, !1) : null != props && updateOptions(domElement, !!hasSrc, props, !0);
				return;
			case "textarea":
				listenToNonDelegatedEvent("invalid", domElement);
				propKey = hasSrcSet = hasSrc = null;
				for (propValue in props) if (props.hasOwnProperty(propValue) && (defaultValue = props[propValue], null != defaultValue)) switch (propValue) {
					case "value":
						hasSrc = defaultValue;
						break;
					case "defaultValue":
						hasSrcSet = defaultValue;
						break;
					case "children":
						propKey = defaultValue;
						break;
					case "dangerouslySetInnerHTML":
						if (null != defaultValue) throw Error(formatProdErrorMessage(91));
						break;
					default: setProp(domElement, tag, propValue, defaultValue, props, null);
				}
				initTextarea(domElement, hasSrc, hasSrcSet, propKey);
				return;
			case "option":
				for (checked in props) if (props.hasOwnProperty(checked) && (hasSrc = props[checked], null != hasSrc)) switch (checked) {
					case "selected":
						domElement.selected = hasSrc && "function" !== typeof hasSrc && "symbol" !== typeof hasSrc;
						break;
					default: setProp(domElement, tag, checked, hasSrc, props, null);
				}
				return;
			case "dialog":
				listenToNonDelegatedEvent("beforetoggle", domElement);
				listenToNonDelegatedEvent("toggle", domElement);
				listenToNonDelegatedEvent("cancel", domElement);
				listenToNonDelegatedEvent("close", domElement);
				break;
			case "iframe":
			case "object":
				listenToNonDelegatedEvent("load", domElement);
				break;
			case "video":
			case "audio":
				for (hasSrc = 0; hasSrc < mediaEventTypes.length; hasSrc++) listenToNonDelegatedEvent(mediaEventTypes[hasSrc], domElement);
				break;
			case "image":
				listenToNonDelegatedEvent("error", domElement);
				listenToNonDelegatedEvent("load", domElement);
				break;
			case "details":
				listenToNonDelegatedEvent("toggle", domElement);
				break;
			case "embed":
			case "source":
			case "link": listenToNonDelegatedEvent("error", domElement), listenToNonDelegatedEvent("load", domElement);
			case "area":
			case "base":
			case "br":
			case "col":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "track":
			case "wbr":
			case "menuitem":
				for (defaultChecked in props) if (props.hasOwnProperty(defaultChecked) && (hasSrc = props[defaultChecked], null != hasSrc)) switch (defaultChecked) {
					case "children":
					case "dangerouslySetInnerHTML": throw Error(formatProdErrorMessage(137, tag));
					default: setProp(domElement, tag, defaultChecked, hasSrc, props, null);
				}
				return;
			default: if (isCustomElement(tag)) {
				for (propValue$204 in props) props.hasOwnProperty(propValue$204) && (hasSrc = props[propValue$204], void 0 !== hasSrc && setPropOnCustomElement(domElement, tag, propValue$204, hasSrc, props, void 0));
				return;
			}
		}
		for (defaultValue in props) props.hasOwnProperty(defaultValue) && (hasSrc = props[defaultValue], null != hasSrc && setProp(domElement, tag, defaultValue, hasSrc, props, null));
	}
	var emptyProps = {};
	function updateProperties(domElement, tag, lastProps, nextProps) {
		switch (tag) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "input":
				var name = null, type = null, value = null, defaultValue = null, lastDefaultValue = null, checked = null, defaultChecked = null;
				for (propKey in lastProps) {
					var lastProp = lastProps[propKey];
					if (lastProps.hasOwnProperty(propKey) && null != lastProp) switch (propKey) {
						case "checked": break;
						case "value": break;
						case "defaultValue": lastDefaultValue = lastProp;
						default: nextProps.hasOwnProperty(propKey) || setProp(domElement, tag, propKey, null, nextProps, lastProp);
					}
				}
				for (var propKey$221 in nextProps) {
					var propKey = nextProps[propKey$221];
					lastProp = lastProps[propKey$221];
					if (nextProps.hasOwnProperty(propKey$221) && (null != propKey || null != lastProp)) switch (propKey$221) {
						case "type":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							type = propKey;
							break;
						case "name":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							name = propKey;
							break;
						case "checked":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							checked = propKey;
							break;
						case "defaultChecked":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							defaultChecked = propKey;
							break;
						case "value":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							value = propKey;
							break;
						case "defaultValue":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							defaultValue = propKey;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (null != propKey) throw Error(formatProdErrorMessage(137, tag));
							break;
						default: propKey !== lastProp && setProp(domElement, tag, propKey$221, propKey, nextProps, lastProp);
					}
				}
				updateInput(domElement, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name);
				return;
			case "select":
				propKey = value = defaultValue = propKey$221 = null;
				for (type in lastProps) if (lastDefaultValue = lastProps[type], lastProps.hasOwnProperty(type) && null != lastDefaultValue) switch (type) {
					case "value": break;
					case "multiple": propKey = lastDefaultValue;
					default: nextProps.hasOwnProperty(type) || setProp(domElement, tag, type, null, nextProps, lastDefaultValue);
				}
				for (name in nextProps) if (type = nextProps[name], lastDefaultValue = lastProps[name], nextProps.hasOwnProperty(name) && (null != type || null != lastDefaultValue)) switch (name) {
					case "value":
						type !== lastDefaultValue && (viewTransitionMutationContext = !0);
						propKey$221 = type;
						break;
					case "defaultValue":
						type !== lastDefaultValue && (viewTransitionMutationContext = !0);
						defaultValue = type;
						break;
					case "multiple": type !== lastDefaultValue && (viewTransitionMutationContext = !0), value = type;
					default: type !== lastDefaultValue && setProp(domElement, tag, name, type, nextProps, lastDefaultValue);
				}
				tag = defaultValue;
				lastProps = value;
				nextProps = propKey;
				null != propKey$221 ? updateOptions(domElement, !!lastProps, propKey$221, !1) : !!nextProps !== !!lastProps && (null != tag ? updateOptions(domElement, !!lastProps, tag, !0) : updateOptions(domElement, !!lastProps, lastProps ? [] : "", !1));
				return;
			case "textarea":
				propKey = propKey$221 = null;
				for (defaultValue in lastProps) if (name = lastProps[defaultValue], lastProps.hasOwnProperty(defaultValue) && null != name && !nextProps.hasOwnProperty(defaultValue)) switch (defaultValue) {
					case "value": break;
					case "children": break;
					default: setProp(domElement, tag, defaultValue, null, nextProps, name);
				}
				for (value in nextProps) if (name = nextProps[value], type = lastProps[value], nextProps.hasOwnProperty(value) && (null != name || null != type)) switch (value) {
					case "value":
						name !== type && (viewTransitionMutationContext = !0);
						propKey$221 = name;
						break;
					case "defaultValue":
						name !== type && (viewTransitionMutationContext = !0);
						propKey = name;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (null != name) throw Error(formatProdErrorMessage(91));
						break;
					default: name !== type && setProp(domElement, tag, value, name, nextProps, type);
				}
				updateTextarea(domElement, propKey$221, propKey);
				return;
			case "option":
				for (var propKey$237 in lastProps) if (propKey$221 = lastProps[propKey$237], lastProps.hasOwnProperty(propKey$237) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$237)) switch (propKey$237) {
					case "selected":
						domElement.selected = !1;
						break;
					default: setProp(domElement, tag, propKey$237, null, nextProps, propKey$221);
				}
				for (lastDefaultValue in nextProps) if (propKey$221 = nextProps[lastDefaultValue], propKey = lastProps[lastDefaultValue], nextProps.hasOwnProperty(lastDefaultValue) && propKey$221 !== propKey && (null != propKey$221 || null != propKey)) switch (lastDefaultValue) {
					case "selected":
						propKey$221 !== propKey && (viewTransitionMutationContext = !0);
						domElement.selected = propKey$221 && "function" !== typeof propKey$221 && "symbol" !== typeof propKey$221;
						break;
					default: setProp(domElement, tag, lastDefaultValue, propKey$221, nextProps, propKey);
				}
				return;
			case "img":
			case "link":
			case "area":
			case "base":
			case "br":
			case "col":
			case "embed":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "source":
			case "track":
			case "wbr":
			case "menuitem":
				for (var propKey$242 in lastProps) propKey$221 = lastProps[propKey$242], lastProps.hasOwnProperty(propKey$242) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$242) && setProp(domElement, tag, propKey$242, null, nextProps, propKey$221);
				for (checked in nextProps) if (propKey$221 = nextProps[checked], propKey = lastProps[checked], nextProps.hasOwnProperty(checked) && propKey$221 !== propKey && (null != propKey$221 || null != propKey)) switch (checked) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (null != propKey$221) throw Error(formatProdErrorMessage(137, tag));
						break;
					default: setProp(domElement, tag, checked, propKey$221, nextProps, propKey);
				}
				return;
			default: if (isCustomElement(tag)) {
				for (var propKey$247 in lastProps) propKey$221 = lastProps[propKey$247], lastProps.hasOwnProperty(propKey$247) && void 0 !== propKey$221 && !nextProps.hasOwnProperty(propKey$247) && setPropOnCustomElement(domElement, tag, propKey$247, void 0, nextProps, propKey$221);
				for (defaultChecked in nextProps) propKey$221 = nextProps[defaultChecked], propKey = lastProps[defaultChecked], !nextProps.hasOwnProperty(defaultChecked) || propKey$221 === propKey || void 0 === propKey$221 && void 0 === propKey || setPropOnCustomElement(domElement, tag, defaultChecked, propKey$221, nextProps, propKey);
				return;
			}
		}
		for (var propKey$252 in lastProps) propKey$221 = lastProps[propKey$252], lastProps.hasOwnProperty(propKey$252) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$252) && setProp(domElement, tag, propKey$252, null, nextProps, propKey$221);
		for (lastProp in nextProps) propKey$221 = nextProps[lastProp], propKey = lastProps[lastProp], !nextProps.hasOwnProperty(lastProp) || propKey$221 === propKey || null == propKey$221 && null == propKey || setProp(domElement, tag, lastProp, propKey$221, nextProps, propKey);
	}
	function isLikelyStaticResource(initiatorType) {
		switch (initiatorType) {
			case "css":
			case "script":
			case "font":
			case "img":
			case "image":
			case "input":
			case "link": return !0;
			default: return !1;
		}
	}
	function estimateBandwidth() {
		if ("function" === typeof performance.getEntriesByType) {
			for (var count = 0, bits = 0, resourceEntries = performance.getEntriesByType("resource"), i = 0; i < resourceEntries.length; i++) {
				var entry = resourceEntries[i], transferSize = entry.transferSize, initiatorType = entry.initiatorType, duration = entry.duration;
				if (transferSize && duration && isLikelyStaticResource(initiatorType)) {
					initiatorType = 0;
					duration = entry.responseEnd;
					for (i += 1; i < resourceEntries.length; i++) {
						var overlapEntry = resourceEntries[i], overlapStartTime = overlapEntry.startTime;
						if (overlapStartTime > duration) break;
						var overlapTransferSize = overlapEntry.transferSize, overlapInitiatorType = overlapEntry.initiatorType;
						overlapTransferSize && isLikelyStaticResource(overlapInitiatorType) && (overlapEntry = overlapEntry.responseEnd, initiatorType += overlapTransferSize * (overlapEntry < duration ? 1 : (duration - overlapStartTime) / (overlapEntry - overlapStartTime)));
					}
					--i;
					bits += 8 * (transferSize + initiatorType) / (entry.duration / 1e3);
					count++;
					if (10 < count) break;
				}
			}
			if (0 < count) return bits / count / 1e6;
		}
		return navigator.connection && (count = navigator.connection.downlink, "number" === typeof count) ? count : 5;
	}
	var eventsEnabled = null, selectionInformation = null;
	function getOwnerDocumentFromRootContainer(rootContainerElement) {
		return 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
	}
	function getOwnHostContext(namespaceURI) {
		switch (namespaceURI) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function getChildHostContextProd(parentNamespace, type) {
		if (0 === parentNamespace) switch (type) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return 1 === parentNamespace && "foreignObject" === type ? 0 : parentNamespace;
	}
	function createHoistableInstance(type, props, rootContainerInstance, internalInstanceHandle) {
		rootContainerInstance = getOwnerDocumentFromRootContainer(rootContainerInstance).createElement(type);
		rootContainerInstance[internalInstanceKey] = internalInstanceHandle;
		rootContainerInstance[internalPropsKey] = props;
		setInitialProperties(rootContainerInstance, type, props);
		markNodeAsHoistable(rootContainerInstance);
		return rootContainerInstance;
	}
	function shouldSetTextContent(type, props) {
		return "textarea" === type || "noscript" === type || "string" === typeof props.children || "number" === typeof props.children || "bigint" === typeof props.children || "object" === typeof props.dangerouslySetInnerHTML && null !== props.dangerouslySetInnerHTML && null != props.dangerouslySetInnerHTML.__html;
	}
	var currentPopstateTransitionEvent = null;
	function shouldAttemptEagerTransition() {
		var event = window.event;
		if (event && "popstate" === event.type) {
			if (event === currentPopstateTransitionEvent) return !1;
			currentPopstateTransitionEvent = event;
			return !0;
		}
		currentPopstateTransitionEvent = null;
		return !1;
	}
	var scheduleTimeout = "function" === typeof setTimeout ? setTimeout : void 0, cancelTimeout = "function" === typeof clearTimeout ? clearTimeout : void 0, localPromise = "function" === typeof Promise ? Promise : void 0, localRequestAnimationFrame = "function" === typeof requestAnimationFrame ? requestAnimationFrame : scheduleTimeout, scheduleMicrotask = "function" === typeof queueMicrotask ? queueMicrotask : "undefined" !== typeof localPromise ? function(callback) {
		return localPromise.resolve(null).then(callback).catch(handleErrorInNextTick);
	} : scheduleTimeout;
	function handleErrorInNextTick(error) {
		setTimeout(function() {
			throw error;
		});
	}
	function isSingletonScope(type) {
		return "head" === type;
	}
	function clearHydrationBoundary(parentInstance, hydrationInstance) {
		var node = hydrationInstance, depth = 0;
		do {
			var nextNode = node.nextSibling;
			parentInstance.removeChild(node);
			if (nextNode && 8 === nextNode.nodeType) if (node = nextNode.data, "/$" === node || "/&" === node) {
				if (0 === depth) {
					parentInstance.removeChild(nextNode);
					retryIfBlockedOn(hydrationInstance);
					return;
				}
				depth--;
			} else if ("$" === node || "$?" === node || "$~" === node || "$!" === node || "&" === node) depth++;
			else if ("html" === node) clearSingletonPreambleContribution(parentInstance.ownerDocument.documentElement);
			else if ("head" === node) {
				node = parentInstance.ownerDocument.head;
				clearSingletonPreambleContribution(node);
				for (var node$jscomp$0 = node.firstChild; node$jscomp$0;) {
					var nextNode$jscomp$0 = node$jscomp$0.nextSibling, nodeName = node$jscomp$0.nodeName;
					node$jscomp$0[internalHoistableMarker] || "SCRIPT" === nodeName || "STYLE" === nodeName || "LINK" === nodeName && "stylesheet" === node$jscomp$0.rel.toLowerCase() || node.removeChild(node$jscomp$0);
					node$jscomp$0 = nextNode$jscomp$0;
				}
			} else "body" === node && clearSingletonPreambleContribution(parentInstance.ownerDocument.body);
			node = nextNode;
		} while (node);
		retryIfBlockedOn(hydrationInstance);
	}
	function hideOrUnhideDehydratedBoundary(suspenseInstance, isHidden) {
		var node = suspenseInstance;
		suspenseInstance = 0;
		do {
			var nextNode = node.nextSibling;
			1 === node.nodeType ? isHidden ? (node._stashedDisplay = node.style.display, node.style.display = "none") : (node.style.display = node._stashedDisplay || "", "" === node.getAttribute("style") && node.removeAttribute("style")) : 3 === node.nodeType && (isHidden ? (node._stashedText = node.nodeValue, node.nodeValue = "") : node.nodeValue = node._stashedText || "");
			if (nextNode && 8 === nextNode.nodeType) if (node = nextNode.data, "/$" === node) if (0 === suspenseInstance) break;
			else suspenseInstance--;
			else "$" !== node && "$?" !== node && "$~" !== node && "$!" !== node || suspenseInstance++;
			node = nextNode;
		} while (node);
	}
	function applyViewTransitionName(instance, name, className) {
		name = CSS.escape(name) !== name ? "r-" + btoa(name).replace(/=/g, "") : name;
		instance.style.viewTransitionName = name;
		null != className && (instance.style.viewTransitionClass = className);
		className = getComputedStyle(instance);
		if ("inline" === className.display) {
			name = instance.getClientRects();
			if (1 === name.length) var JSCompiler_inline_result = 1;
			else for (var i = JSCompiler_inline_result = 0; i < name.length; i++) {
				var rect = name[i];
				0 < rect.width && 0 < rect.height && JSCompiler_inline_result++;
			}
			1 === JSCompiler_inline_result && (instance = instance.style, instance.display = 1 === name.length ? "inline-block" : "block", instance.marginTop = "-" + className.paddingTop, instance.marginBottom = "-" + className.paddingBottom);
		}
	}
	function restoreViewTransitionName(instance, props) {
		instance = instance.style;
		props = props.style;
		var viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionName") ? props.viewTransitionName : props.hasOwnProperty("view-transition-name") ? props["view-transition-name"] : null : null;
		instance.viewTransitionName = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
		viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionClass") ? props.viewTransitionClass : props.hasOwnProperty("view-transition-class") ? props["view-transition-class"] : null : null;
		instance.viewTransitionClass = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
		"inline-block" === instance.display && (null == props ? instance.display = instance.margin = "" : (viewTransitionName = props.display, instance.display = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, viewTransitionName = props.margin, null != viewTransitionName ? instance.margin = viewTransitionName : (viewTransitionName = props.hasOwnProperty("marginTop") ? props.marginTop : props["margin-top"], instance.marginTop = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, props = props.hasOwnProperty("marginBottom") ? props.marginBottom : props["margin-bottom"], instance.marginBottom = null == props || "boolean" === typeof props ? "" : props)));
	}
	function createMeasurement(rect, computedStyle, element) {
		element = element.ownerDocument.defaultView;
		return {
			rect,
			abs: "absolute" === computedStyle.position || "fixed" === computedStyle.position,
			clip: "none" !== computedStyle.clipPath || "visible" !== computedStyle.overflow || "none" !== computedStyle.filter || "none" !== computedStyle.mask || "none" !== computedStyle.mask || "0px" !== computedStyle.borderRadius,
			view: 0 <= rect.bottom && 0 <= rect.right && rect.top <= element.innerHeight && rect.left <= element.innerWidth
		};
	}
	function measureInstance(instance) {
		return createMeasurement(instance.getBoundingClientRect(), getComputedStyle(instance), instance);
	}
	function measureClonedInstance(instance) {
		var measuredRect = instance.getBoundingClientRect();
		measuredRect = new DOMRect(measuredRect.x + 2e4, measuredRect.y + 2e4, measuredRect.width, measuredRect.height);
		var computedStyle = getComputedStyle(instance);
		return createMeasurement(measuredRect, computedStyle, instance);
	}
	function forceLayout(ownerDocument) {
		return ownerDocument.documentElement.clientHeight;
	}
	function waitForImageToLoad(resolve) {
		this.addEventListener("load", resolve);
		this.addEventListener("error", resolve);
	}
	function startViewTransition(suspendedState, rootContainer, transitionTypes, mutationCallback, layoutCallback, afterMutationCallback, spawnedWorkCallback, passiveCallback, errorCallback) {
		var ownerDocument = 9 === rootContainer.nodeType ? rootContainer : rootContainer.ownerDocument;
		try {
			var transition = ownerDocument.startViewTransition({
				update: function() {
					var ownerWindow = ownerDocument.defaultView, pendingNavigation = ownerWindow.navigation && ownerWindow.navigation.transition, previousFontLoadingStatus = ownerDocument.fonts.status;
					mutationCallback();
					var blockingPromises = [];
					"loaded" === previousFontLoadingStatus && (forceLayout(ownerDocument), "loading" === ownerDocument.fonts.status && blockingPromises.push(ownerDocument.fonts.ready));
					previousFontLoadingStatus = blockingPromises.length;
					if (null !== suspendedState) for (var suspenseyImages = suspendedState.suspenseyImages, imgBytes = 0, i = 0; i < suspenseyImages.length; i++) {
						var suspenseyImage = suspenseyImages[i];
						if (!suspenseyImage.complete) {
							var rect = suspenseyImage.getBoundingClientRect();
							if (0 < rect.bottom && 0 < rect.right && rect.top < ownerWindow.innerHeight && rect.left < ownerWindow.innerWidth) {
								imgBytes += estimateImageBytes(suspenseyImage);
								if (imgBytes > estimatedBytesWithinLimit) {
									blockingPromises.length = previousFontLoadingStatus;
									break;
								}
								suspenseyImage = new Promise(waitForImageToLoad.bind(suspenseyImage));
								blockingPromises.push(suspenseyImage);
							}
						}
					}
					if (0 < blockingPromises.length) return ownerWindow = Promise.race([Promise.all(blockingPromises), new Promise(function(resolve) {
						return setTimeout(resolve, 500);
					})]).then(layoutCallback, layoutCallback), (pendingNavigation ? Promise.allSettled([pendingNavigation.finished, ownerWindow]) : ownerWindow).then(afterMutationCallback, afterMutationCallback);
					layoutCallback();
					if (pendingNavigation) return pendingNavigation.finished.then(afterMutationCallback, afterMutationCallback);
					afterMutationCallback();
				},
				types: transitionTypes
			});
			ownerDocument.__reactViewTransition = transition;
			var viewTransitionAnimations = [];
			transition.ready.then(function() {
				for (var animations = ownerDocument.documentElement.getAnimations({ subtree: !0 }), i = 0; i < animations.length; i++) {
					var animation = animations[i], effect = animation.effect, pseudoElement = effect.pseudoElement;
					if (null != pseudoElement && pseudoElement.startsWith("::view-transition")) {
						viewTransitionAnimations.push(animation);
						animation = effect.getKeyframes();
						for (var height = pseudoElement = void 0, unchangedDimensions = !0, j = 0; j < animation.length; j++) {
							var keyframe = animation[j], w = keyframe.width;
							if (void 0 === pseudoElement) pseudoElement = w;
							else if (pseudoElement !== w) {
								unchangedDimensions = !1;
								break;
							}
							w = keyframe.height;
							if (void 0 === height) height = w;
							else if (height !== w) {
								unchangedDimensions = !1;
								break;
							}
							delete keyframe.width;
							delete keyframe.height;
							"none" === keyframe.transform && delete keyframe.transform;
						}
						unchangedDimensions && void 0 !== pseudoElement && void 0 !== height && (effect.setKeyframes(animation), unchangedDimensions = getComputedStyle(effect.target, effect.pseudoElement), unchangedDimensions.width !== pseudoElement || unchangedDimensions.height !== height) && (unchangedDimensions = animation[0], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, unchangedDimensions = animation[animation.length - 1], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, effect.setKeyframes(animation));
					}
				}
				spawnedWorkCallback();
			}, function(error) {
				ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
				try {
					if ("object" === typeof error && null !== error) switch (error.name) {
						case "InvalidStateError": if ("View transition was skipped because document visibility state is hidden." === error.message || "Skipping view transition because document visibility state has become hidden." === error.message || "Skipping view transition because viewport size changed." === error.message || "Transition was aborted because of invalid state" === error.message) error = null;
					}
					null !== error && errorCallback(error);
				} finally {
					mutationCallback(), layoutCallback(), spawnedWorkCallback();
				}
			});
			transition.finished.finally(function() {
				for (var i = 0; i < viewTransitionAnimations.length; i++) viewTransitionAnimations[i].cancel();
				ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
				passiveCallback();
			});
			return transition;
		} catch (x) {
			return mutationCallback(), layoutCallback(), spawnedWorkCallback(), null;
		}
	}
	function ViewTransitionPseudoElement(pseudo, name) {
		this._scope = document.documentElement;
		this._selector = "::view-transition-" + pseudo + "(" + name + ")";
	}
	ViewTransitionPseudoElement.prototype.animate = function(keyframes, options) {
		options = "number" === typeof options ? { duration: options } : assign({}, options);
		options.pseudoElement = this._selector;
		return this._scope.animate(keyframes, options);
	};
	ViewTransitionPseudoElement.prototype.getAnimations = function() {
		for (var scope = this._scope, selector = this._selector, animations = scope.getAnimations({ subtree: !0 }), result = [], i = 0; i < animations.length; i++) {
			var effect = animations[i].effect;
			null !== effect && effect.target === scope && effect.pseudoElement === selector && result.push(animations[i]);
		}
		return result;
	};
	ViewTransitionPseudoElement.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	};
	function createViewTransitionInstance(name) {
		return {
			name,
			group: new ViewTransitionPseudoElement("group", name),
			imagePair: new ViewTransitionPseudoElement("image-pair", name),
			old: new ViewTransitionPseudoElement("old", name),
			new: new ViewTransitionPseudoElement("new", name)
		};
	}
	function FragmentInstance(fragmentFiber) {
		this._fragmentFiber = fragmentFiber;
		this._observers = this._eventListeners = null;
	}
	FragmentInstance.prototype.addEventListener = function(type, listener, optionsOrUseCapture) {
		var signal = null, cleanup = null;
		if (null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && (signal = optionsOrUseCapture.signal || null, null !== signal && signal.aborted)) return;
		null === this._eventListeners && (this._eventListeners = []);
		var listeners = this._eventListeners;
		if (-1 === indexOfEventListener(listeners, type, listener, optionsOrUseCapture)) {
			var fragmentInstance = this, attachedListener = listener;
			null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && !0 === optionsOrUseCapture.once && (attachedListener = function(event) {
				fragmentInstance.removeEventListener(type, listener, optionsOrUseCapture);
				"function" === typeof listener ? listener.call(this, event) : listener.handleEvent(event);
			});
			null !== signal && (cleanup = fragmentInstance.removeEventListener.bind(fragmentInstance, type, listener, optionsOrUseCapture), signal.addEventListener("abort", cleanup, { once: !0 }), cleanup = signal.removeEventListener.bind(signal, "abort", cleanup));
			signal = getAttachOptions(optionsOrUseCapture);
			listeners.push({
				type,
				listener,
				optionsOrUseCapture,
				attachedListener,
				cleanup
			});
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, addEventListenerToChild, type, attachedListener, signal);
		}
		this._eventListeners = listeners;
	};
	function addEventListenerToChild(child, type, listener, optionsOrUseCapture) {
		getInstanceFromHostFiber(child).addEventListener(type, listener, optionsOrUseCapture);
		return !1;
	}
	FragmentInstance.prototype.removeEventListener = function(type, listener, optionsOrUseCapture) {
		var listeners = this._eventListeners;
		if (null !== listeners && (listener = indexOfEventListener(listeners, type, listener, optionsOrUseCapture), -1 !== listener)) {
			var _listeners$index = listeners[listener];
			optionsOrUseCapture = _listeners$index.attachedListener;
			var cleanup = _listeners$index.cleanup;
			_listeners$index = getAttachOptions(_listeners$index.optionsOrUseCapture);
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, removeEventListenerFromChild, type, optionsOrUseCapture, _listeners$index);
			listeners.splice(listener, 1);
			null !== cleanup && cleanup();
		}
	};
	function removeEventListenerFromChild(child, type, listener, optionsOrUseCapture) {
		getInstanceFromHostFiber(child).removeEventListener(type, listener, optionsOrUseCapture);
		return !1;
	}
	function getAttachOptions(opts) {
		return null != opts && "boolean" !== typeof opts && (!0 === opts.once || opts.signal instanceof AbortSignal) ? {
			capture: opts.capture,
			passive: opts.passive
		} : opts;
	}
	function normalizeListenerOptions(opts) {
		return null == opts ? "c=0" : "boolean" === typeof opts ? "c=" + (opts ? "1" : "0") : "c=" + (opts.capture ? "1" : "0");
	}
	function indexOfEventListener(eventListeners, type, listener, optionsOrUseCapture) {
		if (0 === eventListeners.length) return -1;
		optionsOrUseCapture = normalizeListenerOptions(optionsOrUseCapture);
		for (var i = 0; i < eventListeners.length; i++) {
			var item = eventListeners[i];
			if (item.type === type && item.listener === listener && normalizeListenerOptions(item.optionsOrUseCapture) === optionsOrUseCapture) return i;
		}
		return -1;
	}
	FragmentInstance.prototype.dispatchEvent = function(event) {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		if (null === parentHostFiber) return !0;
		parentHostFiber = getInstanceFromHostFiber(parentHostFiber);
		var eventListeners = this._eventListeners;
		if (null !== eventListeners && 0 < eventListeners.length || !event.bubbles) {
			var temp = 9 === parentHostFiber.nodeType ? parentHostFiber.createComment("") : document.createTextNode("");
			if (eventListeners) for (var i = 0; i < eventListeners.length; i++) {
				var _eventListeners$i = eventListeners[i];
				temp.addEventListener(_eventListeners$i.type, _eventListeners$i.attachedListener, getAttachOptions(_eventListeners$i.optionsOrUseCapture));
			}
			parentHostFiber.appendChild(temp);
			event = temp.dispatchEvent(event);
			if (eventListeners) for (i = 0; i < eventListeners.length; i++) _eventListeners$i = eventListeners[i], temp.removeEventListener(_eventListeners$i.type, _eventListeners$i.attachedListener, getAttachOptions(_eventListeners$i.optionsOrUseCapture));
			parentHostFiber.removeChild(temp);
			return event;
		}
		return parentHostFiber.dispatchEvent(event);
	};
	FragmentInstance.prototype.focus = function(focusOptions) {
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !0, setFocusOnFiberIfFocusable, focusOptions, void 0, void 0);
	};
	function setFocusOnFiberIfFocusable(fiber, focusOptions) {
		if (6 === fiber.tag) return !1;
		fiber = getInstanceFromHostFiber(fiber);
		return setFocusIfFocusable(fiber, focusOptions);
	}
	FragmentInstance.prototype.focusLast = function(focusOptions) {
		var children = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !0, collectChildren, children, void 0, void 0);
		for (var i = children.length - 1; 0 <= i && !setFocusOnFiberIfFocusable(children[i], focusOptions); i--);
	};
	function collectChildren(child, collection) {
		collection.push(child);
		return !1;
	}
	FragmentInstance.prototype.blur = function() {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		null !== parentHostFiber && (parentHostFiber = getInstanceFromHostFiber(parentHostFiber), parentHostFiber = getOwnerDocumentFromRootContainer(parentHostFiber).activeElement, null !== parentHostFiber && traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, blurActiveElementWithinFragment, parentHostFiber, void 0, void 0));
	};
	function blurActiveElementWithinFragment(child, activeElement) {
		if (6 === child.tag) return !1;
		child = getInstanceFromHostFiber(child);
		return child === activeElement || child.contains(activeElement) ? (activeElement.blur(), !0) : !1;
	}
	FragmentInstance.prototype.observeUsing = function(observer) {
		null === this._observers && (this._observers = /* @__PURE__ */ new Set());
		this._observers.add(observer);
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, observeChild, observer, void 0, void 0);
	};
	function observeChild(child, observer) {
		if (6 === child.tag) return !1;
		child = getInstanceFromHostFiber(child);
		observer.observe(child);
		return !1;
	}
	FragmentInstance.prototype.unobserveUsing = function(observer) {
		var observers = this._observers;
		if (null !== observers && observers.has(observer)) {
			observers.delete(observer);
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, unobserveChild, observer, void 0, void 0);
			for (var i = observers = 0; i < pendingIntersectionUnobserves.length; i++) {
				var pending = pendingIntersectionUnobserves[i];
				pending.fragmentInstance === this && pending.observer === observer ? observer.unobserve(pending.instance) : pendingIntersectionUnobserves[observers++] = pending;
			}
			pendingIntersectionUnobserves.length = observers;
		}
	};
	function unobserveChild(child, observer) {
		if (6 === child.tag) return !1;
		child = getInstanceFromHostFiber(child);
		observer.unobserve(child);
		return !1;
	}
	var pendingIntersectionUnobserves = [], intersectionUnobserveScheduled = !1;
	function schedulePendingIntersectionUnobserve(fragmentInstance, observer, instance) {
		pendingIntersectionUnobserves.push({
			fragmentInstance,
			observer,
			instance
		});
		intersectionUnobserveScheduled || (intersectionUnobserveScheduled = !0, requestPostPaintCallback(function() {
			intersectionUnobserveScheduled = !1;
			var pending = pendingIntersectionUnobserves;
			pendingIntersectionUnobserves = [];
			for (var i = 0; i < pending.length; i++) {
				var item = pending[i];
				item.observer.unobserve(item.instance);
			}
		}));
	}
	FragmentInstance.prototype.getClientRects = function() {
		var rects = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectClientRects, rects, void 0, void 0);
		return rects;
	};
	function collectClientRects(child, rects) {
		if (6 === child.tag) {
			child = child.stateNode;
			var range = child.ownerDocument.createRange();
			range.selectNodeContents(child);
			rects.push.apply(rects, range.getClientRects());
		} else child = getInstanceFromHostFiber(child), rects.push.apply(rects, child.getClientRects());
		return !1;
	}
	FragmentInstance.prototype.getRootNode = function(getRootNodeOptions) {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		return null === parentHostFiber ? this : getInstanceFromHostFiber(parentHostFiber).getRootNode(getRootNodeOptions);
	};
	FragmentInstance.prototype.compareDocumentPosition = function(otherNode) {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		if (null === parentHostFiber) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var children = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectChildren, children, void 0, void 0);
		var parentHostInstance = getInstanceFromHostFiber(parentHostFiber);
		if (0 === children.length) {
			children = parentHostInstance;
			if (fiberIsPortaledIntoHost(this._fragmentFiber)) {
				a: {
					for (parentHostFiber = this._fragmentFiber.return; null !== parentHostFiber;) {
						if (4 === parentHostFiber.tag) {
							parentHostFiber = parentHostFiber.stateNode.containerInfo;
							break a;
						}
						if (3 === parentHostFiber.tag || 5 === parentHostFiber.tag || 27 === parentHostFiber.tag) break;
						parentHostFiber = parentHostFiber.return;
					}
					parentHostFiber = null;
				}
				null != parentHostFiber && (children = parentHostFiber);
			}
			parentHostFiber = this._fragmentFiber;
			var result = parentHostInstance = children.compareDocumentPosition(otherNode);
			children === otherNode ? result = Node.DOCUMENT_POSITION_CONTAINS : parentHostInstance & Node.DOCUMENT_POSITION_CONTAINED_BY && (children = getFragmentInstanceOrTextInstanceSiblings(parentHostFiber)[1], null === children ? result = Node.DOCUMENT_POSITION_PRECEDING : (otherNode = getInstanceFromHostFiber(children).compareDocumentPosition(otherNode), result = 0 === otherNode || otherNode & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING));
			return result |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
		}
		parentHostFiber = getInstanceFromHostFiber(children[0]);
		result = getInstanceFromHostFiber(children[children.length - 1]);
		var parentHostInstanceFromDOM = fiberIsPortaledIntoHost(this._fragmentFiber) ? parentHostFiber.parentElement : parentHostInstance;
		if (null == parentHostInstanceFromDOM) return Node.DOCUMENT_POSITION_DISCONNECTED;
		parentHostInstance = parentHostInstanceFromDOM.compareDocumentPosition(parentHostFiber) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		parentHostInstanceFromDOM = parentHostInstanceFromDOM.compareDocumentPosition(result) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		var firstResult = parentHostFiber.compareDocumentPosition(otherNode), lastResult = result.compareDocumentPosition(otherNode), otherNodeIsWithinFirstOrLastChild = firstResult & Node.DOCUMENT_POSITION_CONTAINED_BY || lastResult & Node.DOCUMENT_POSITION_CONTAINED_BY;
		lastResult = parentHostInstance && parentHostInstanceFromDOM && firstResult & Node.DOCUMENT_POSITION_FOLLOWING && lastResult & Node.DOCUMENT_POSITION_PRECEDING;
		parentHostFiber = parentHostInstance && parentHostFiber === otherNode || parentHostInstanceFromDOM && result === otherNode || otherNodeIsWithinFirstOrLastChild || lastResult ? Node.DOCUMENT_POSITION_CONTAINED_BY : !parentHostInstance && parentHostFiber === otherNode || !parentHostInstanceFromDOM && result === otherNode ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : firstResult;
		return parentHostFiber & Node.DOCUMENT_POSITION_DISCONNECTED || parentHostFiber & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || validateDocumentPositionWithFiberTree(parentHostFiber, this._fragmentFiber, children[0], children[children.length - 1], otherNode) ? parentHostFiber : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	};
	function validateDocumentPositionWithFiberTree(documentPosition, fragmentFiber, precedingBoundaryFiber, followingBoundaryFiber, otherNode) {
		var otherFiber = getClosestInstanceFromNode(otherNode);
		if (documentPosition & Node.DOCUMENT_POSITION_CONTAINED_BY) {
			if (precedingBoundaryFiber = !!otherFiber) a: {
				for (; null !== otherFiber;) {
					if (7 === otherFiber.tag && (otherFiber === fragmentFiber || otherFiber.alternate === fragmentFiber)) {
						precedingBoundaryFiber = !0;
						break a;
					}
					otherFiber = otherFiber.return;
				}
				precedingBoundaryFiber = !1;
			}
			return precedingBoundaryFiber;
		}
		if (documentPosition & Node.DOCUMENT_POSITION_CONTAINS) {
			if (null === otherFiber) return otherFiber = otherNode.ownerDocument, otherNode === otherFiber || otherNode === otherFiber.documentElement || otherNode === otherFiber.body;
			a: {
				otherFiber = fragmentFiber;
				for (fragmentFiber = getFragmentParentInstanceOrContainerFiber(fragmentFiber); null !== otherFiber;) {
					if (!(5 !== otherFiber.tag && 3 !== otherFiber.tag && 27 !== otherFiber.tag || otherFiber !== fragmentFiber && otherFiber.alternate !== fragmentFiber)) {
						otherFiber = !0;
						break a;
					}
					otherFiber = otherFiber.return;
				}
				otherFiber = !1;
			}
			return otherFiber;
		}
		return documentPosition & Node.DOCUMENT_POSITION_PRECEDING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === precedingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(precedingBoundaryFiber, otherFiber, getParentForFragmentAncestors), null === fragmentFiber ? fragmentFiber = !1 : (traverseVisibleInstancesAndTextInstances(fragmentFiber, !0, isFiberPrecedingCheck, otherFiber, precedingBoundaryFiber), otherFiber = searchTarget, searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : documentPosition & Node.DOCUMENT_POSITION_FOLLOWING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === followingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(followingBoundaryFiber, otherFiber, getParentForFragmentAncestors), null === fragmentFiber ? fragmentFiber = !1 : (traverseVisibleInstancesAndTextInstances(fragmentFiber, !0, isFiberFollowingCheck, otherFiber, followingBoundaryFiber), otherFiber = searchTarget, searchBoundary = searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : !1;
	}
	function scrollTextNodeIntoView(textNode, resolvedAlignToTop) {
		var range = textNode.ownerDocument.createRange();
		range.selectNodeContents(textNode);
		textNode = range.getBoundingClientRect();
		window.scrollTo(window.scrollX + textNode.left, resolvedAlignToTop ? window.scrollY + textNode.top : window.scrollY + textNode.bottom - window.innerHeight);
	}
	FragmentInstance.prototype.scrollIntoView = function(alignToTop) {
		if ("object" === typeof alignToTop) throw Error(formatProdErrorMessage(566));
		var children = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectChildren, children, void 0, void 0);
		var resolvedAlignToTop = !1 !== alignToTop;
		if (0 === children.length) {
			var hostSiblings = getFragmentInstanceOrTextInstanceSiblings(this._fragmentFiber);
			hostSiblings = resolvedAlignToTop ? hostSiblings[1] || hostSiblings[0] || getFragmentParentInstanceOrContainerFiber(this._fragmentFiber) : hostSiblings[0] || hostSiblings[1];
			if (null === hostSiblings) return;
			if (6 === hostSiblings.tag) {
				alignToTop = getInstanceFromHostFiber(hostSiblings);
				scrollTextNodeIntoView(alignToTop, resolvedAlignToTop);
				return;
			}
			hostSiblings = getInstanceFromHostFiber(hostSiblings);
			if (9 !== hostSiblings.nodeType) {
				if (11 === hostSiblings.nodeType) {
					resolvedAlignToTop = "host" in hostSiblings ? hostSiblings.host : null;
					null !== resolvedAlignToTop && resolvedAlignToTop.scrollIntoView(alignToTop);
					return;
				}
				hostSiblings.scrollIntoView(alignToTop);
			}
		}
		for (hostSiblings = resolvedAlignToTop ? children.length - 1 : 0; hostSiblings !== (resolvedAlignToTop ? -1 : children.length);) {
			var child = children[hostSiblings];
			6 === child.tag ? (child = getInstanceFromHostFiber(child), scrollTextNodeIntoView(child, resolvedAlignToTop)) : getInstanceFromHostFiber(child).scrollIntoView(alignToTop);
			hostSiblings += resolvedAlignToTop ? -1 : 1;
		}
	};
	function addFragmentHandleToFiber(child, fragmentInstance) {
		child = getInstanceFromHostFiber(child);
		addFragmentHandleToInstance(child, fragmentInstance);
		return !1;
	}
	function addFragmentHandleToInstance(instance, fragmentInstance) {
		instance.reactFragments ??= /* @__PURE__ */ new Set();
		instance.reactFragments.add(fragmentInstance);
	}
	function commitNewChildToFragmentInstance(childInstance, fragmentInstance) {
		var eventListeners = fragmentInstance._eventListeners;
		if (null !== eventListeners) for (var i$jscomp$0 = 0; i$jscomp$0 < eventListeners.length; i$jscomp$0++) {
			var _eventListeners$i3 = eventListeners[i$jscomp$0];
			childInstance.addEventListener(_eventListeners$i3.type, _eventListeners$i3.attachedListener, getAttachOptions(_eventListeners$i3.optionsOrUseCapture));
		}
		3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
			for (var writeIdx = 0, i = 0; i < pendingIntersectionUnobserves.length; i++) {
				var pending = pendingIntersectionUnobserves[i];
				if (pending.fragmentInstance !== fragmentInstance || pending.observer !== observer || pending.instance !== childInstance) pendingIntersectionUnobserves[writeIdx++] = pending;
			}
			pendingIntersectionUnobserves.length = writeIdx;
			observer.observe(childInstance);
		}), addFragmentHandleToInstance(childInstance, fragmentInstance));
	}
	function deleteChildFromFragmentInstance(childInstance, fragmentInstance) {
		var eventListeners = fragmentInstance._eventListeners;
		if (null !== eventListeners) for (var i = 0; i < eventListeners.length; i++) {
			var _eventListeners$i4 = eventListeners[i];
			childInstance.removeEventListener(_eventListeners$i4.type, _eventListeners$i4.attachedListener, getAttachOptions(_eventListeners$i4.optionsOrUseCapture));
		}
		3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
			"string" === typeof observer.rootMargin ? schedulePendingIntersectionUnobserve(fragmentInstance, observer, childInstance) : observer.unobserve(childInstance);
		}), null != childInstance.reactFragments && childInstance.reactFragments.delete(fragmentInstance));
	}
	function clearContainerSparingly(container) {
		var nextNode = container.firstChild;
		nextNode && 10 === nextNode.nodeType && (nextNode = nextNode.nextSibling);
		for (; nextNode;) {
			var node = nextNode;
			nextNode = nextNode.nextSibling;
			switch (node.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					clearContainerSparingly(node);
					detachDeletedInstance(node);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if ("stylesheet" === node.rel.toLowerCase()) continue;
			}
			container.removeChild(node);
		}
	}
	function canHydrateInstance(instance, type, props, inRootOrSingleton) {
		for (; 1 === instance.nodeType;) {
			var anyProps = props;
			if (instance.nodeName.toLowerCase() !== type.toLowerCase()) {
				if (!inRootOrSingleton && ("INPUT" !== instance.nodeName || "hidden" !== instance.type)) break;
			} else if (!inRootOrSingleton) if ("input" === type && "hidden" === instance.type) {
				var name = null == anyProps.name ? null : "" + anyProps.name;
				if ("hidden" === anyProps.type && instance.getAttribute("name") === name) return instance;
			} else return instance;
			else if (!instance[internalHoistableMarker]) switch (type) {
				case "meta":
					if (!instance.hasAttribute("itemprop")) break;
					return instance;
				case "link":
					name = instance.getAttribute("rel");
					if ("stylesheet" === name && instance.hasAttribute("data-precedence")) break;
					else if (name !== anyProps.rel || instance.getAttribute("href") !== (null == anyProps.href || "" === anyProps.href ? null : anyProps.href) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin) || instance.getAttribute("title") !== (null == anyProps.title ? null : anyProps.title)) break;
					return instance;
				case "style":
					if (instance.hasAttribute("data-precedence")) break;
					return instance;
				case "script":
					name = instance.getAttribute("src");
					if ((name !== (null == anyProps.src ? null : anyProps.src) || instance.getAttribute("type") !== (null == anyProps.type ? null : anyProps.type) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin)) && name && instance.hasAttribute("async") && !instance.hasAttribute("itemprop")) break;
					return instance;
				default: return instance;
			}
			instance = getNextHydratable(instance.nextSibling);
			if (null === instance) break;
		}
		return null;
	}
	function canHydrateTextInstance(instance, text, inRootOrSingleton) {
		if ("" === text) return null;
		for (; 3 !== instance.nodeType;) {
			if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton) return null;
			instance = getNextHydratable(instance.nextSibling);
			if (null === instance) return null;
		}
		return instance;
	}
	function canHydrateHydrationBoundary(instance, inRootOrSingleton) {
		for (; 8 !== instance.nodeType;) {
			if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton) return null;
			instance = getNextHydratable(instance.nextSibling);
			if (null === instance) return null;
		}
		return instance;
	}
	function isSuspenseInstancePending(instance) {
		return "$?" === instance.data || "$~" === instance.data;
	}
	function isSuspenseInstanceFallback(instance) {
		return "$!" === instance.data || "$?" === instance.data && "loading" !== instance.ownerDocument.readyState;
	}
	function registerSuspenseInstanceRetry(instance, callback) {
		var ownerDocument = instance.ownerDocument;
		if ("$~" === instance.data) instance._reactRetry = callback;
		else if ("$?" !== instance.data || "loading" !== ownerDocument.readyState) callback();
		else {
			var listener = function() {
				callback();
				ownerDocument.removeEventListener("DOMContentLoaded", listener);
			};
			ownerDocument.addEventListener("DOMContentLoaded", listener);
			instance._reactRetry = listener;
		}
	}
	function getNextHydratable(node) {
		for (; null != node; node = node.nextSibling) {
			var nodeType = node.nodeType;
			if (1 === nodeType || 3 === nodeType) break;
			if (8 === nodeType) {
				nodeType = node.data;
				if ("$" === nodeType || "$!" === nodeType || "$?" === nodeType || "$~" === nodeType || "&" === nodeType || "F!" === nodeType || "F" === nodeType) break;
				if ("/$" === nodeType || "/&" === nodeType) return null;
			}
		}
		return node;
	}
	var previousHydratableOnEnteringScopedSingleton = null;
	function getNextHydratableInstanceAfterHydrationBoundary(hydrationInstance) {
		hydrationInstance = hydrationInstance.nextSibling;
		for (var depth = 0; hydrationInstance;) {
			if (8 === hydrationInstance.nodeType) {
				var data = hydrationInstance.data;
				if ("/$" === data || "/&" === data) {
					if (0 === depth) return getNextHydratable(hydrationInstance.nextSibling);
					depth--;
				} else "$" !== data && "$!" !== data && "$?" !== data && "$~" !== data && "&" !== data || depth++;
			}
			hydrationInstance = hydrationInstance.nextSibling;
		}
		return null;
	}
	function getParentHydrationBoundary(targetInstance) {
		targetInstance = targetInstance.previousSibling;
		for (var depth = 0; targetInstance;) {
			if (8 === targetInstance.nodeType) {
				var data = targetInstance.data;
				if ("$" === data || "$!" === data || "$?" === data || "$~" === data || "&" === data) {
					if (0 === depth) return targetInstance;
					depth--;
				} else "/$" !== data && "/&" !== data || depth++;
			}
			targetInstance = targetInstance.previousSibling;
		}
		return null;
	}
	function setFocusIfFocusable(node, focusOptions) {
		function handleFocus() {
			didFocus = !0;
		}
		if (node.ownerDocument.activeElement === node) return !0;
		var didFocus = !1;
		try {
			node.ownerDocument.addEventListener("focus", handleFocus, !0), (node.focus || HTMLElement.prototype.focus).call(node, focusOptions);
		} finally {
			node.ownerDocument.removeEventListener("focus", handleFocus, !0);
		}
		return didFocus;
	}
	function requestPostPaintCallback(callback) {
		localRequestAnimationFrame(function() {
			localRequestAnimationFrame(function(time) {
				return callback(time);
			});
		});
	}
	function resolveSingletonInstance(type, props, rootContainerInstance) {
		props = getOwnerDocumentFromRootContainer(rootContainerInstance);
		switch (type) {
			case "html":
				type = props.documentElement;
				if (!type) throw Error(formatProdErrorMessage(452));
				return type;
			case "head":
				type = props.head;
				if (!type) throw Error(formatProdErrorMessage(453));
				return type;
			case "body":
				type = props.body;
				if (!type) throw Error(formatProdErrorMessage(454));
				return type;
			default: throw Error(formatProdErrorMessage(451));
		}
	}
	function releaseSingletonInstance(instance, type, props) {
		for (var propKey in props) {
			var propValue = props[propKey];
			props.hasOwnProperty(propKey) && null != propValue && setProp(instance, type, propKey, null, emptyProps, propValue);
		}
		null != props.dangerouslySetInnerHTML && (instance.textContent = "");
		instance.onclick === noop$1 && (instance.onclick = null);
		detachDeletedInstance(instance);
	}
	function clearSingletonPreambleContribution(instance) {
		for (var attributes = instance.attributes; attributes.length;) instance.removeAttributeNode(attributes[0]);
		detachDeletedInstance(instance);
	}
	var preloadPropsMap = /* @__PURE__ */ new Map(), preconnectsSet = /* @__PURE__ */ new Set();
	function getHoistableRoot(container) {
		if ("function" === typeof container.getRootNode) {
			var rootNode = container.getRootNode();
			if (9 === rootNode.nodeType || 11 === rootNode.nodeType) return rootNode;
		}
		return 9 === container.nodeType ? container : container.ownerDocument;
	}
	var previousDispatcher = ReactDOMSharedInternals.d;
	ReactDOMSharedInternals.d = {
		f: flushSyncWork,
		r: requestFormReset,
		D: prefetchDNS,
		C: preconnect,
		L: preload,
		m: preloadModule,
		X: preinitScript,
		S: preinitStyle,
		M: preinitModuleScript
	};
	function flushSyncWork() {
		var previousWasRendering = previousDispatcher.f(), wasRendering = flushSyncWork$1();
		return previousWasRendering || wasRendering;
	}
	function requestFormReset(form) {
		var formInst = getInstanceFromNode(form);
		null !== formInst && 5 === formInst.tag && "form" === formInst.type ? requestFormReset$1(formInst) : previousDispatcher.r(form);
	}
	var globalDocument = "undefined" === typeof document ? null : document;
	function preconnectAs(rel, href, crossOrigin) {
		var ownerDocument = globalDocument;
		if (ownerDocument && "string" === typeof href && href) {
			var limitedEscapedHref = escapeSelectorAttributeValueInsideDoubleQuotes(href);
			limitedEscapedHref = "link[rel=\"" + rel + "\"][href=\"" + limitedEscapedHref + "\"]";
			"string" === typeof crossOrigin && (limitedEscapedHref += "[crossorigin=\"" + crossOrigin + "\"]");
			preconnectsSet.has(limitedEscapedHref) || (preconnectsSet.add(limitedEscapedHref), rel = {
				rel,
				crossOrigin,
				href
			}, null === ownerDocument.querySelector(limitedEscapedHref) && (href = ownerDocument.createElement("link"), setInitialProperties(href, "link", rel), markNodeAsHoistable(href), ownerDocument.head.appendChild(href)));
		}
	}
	function prefetchDNS(href) {
		previousDispatcher.D(href);
		preconnectAs("dns-prefetch", href, null);
	}
	function preconnect(href, crossOrigin) {
		previousDispatcher.C(href, crossOrigin);
		preconnectAs("preconnect", href, crossOrigin);
	}
	function preload(href, as, options) {
		previousDispatcher.L(href, as, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && href && as) {
			var preloadSelector = "link[rel=\"preload\"][as=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(as) + "\"]";
			"image" === as ? options && options.imageSrcSet ? (preloadSelector += "[imagesrcset=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(options.imageSrcSet) + "\"]", "string" === typeof options.imageSizes && (preloadSelector += "[imagesizes=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(options.imageSizes) + "\"]")) : preloadSelector += "[href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]" : preloadSelector += "[href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]";
			var key = preloadSelector;
			switch (as) {
				case "style":
					key = getStyleKey(href);
					break;
				case "script": key = getScriptKey(href);
			}
			if (!(preloadPropsMap.has(key) || (href = assign({
				rel: "preload",
				href: "image" === as && options && options.imageSrcSet ? void 0 : href,
				as
			}, options), preloadPropsMap.set(key, href), null !== ownerDocument.querySelector(preloadSelector) || "style" === as && ownerDocument.querySelector(getStylesheetSelectorFromKey(key)) || "script" === as && ownerDocument.querySelector(getScriptSelectorFromKey(key))))) {
				var instance = ownerDocument.createElement("link");
				setInitialProperties(instance, "link", href);
				"style" === as && (instance[internalLoadPendingKey] = !0, instance.onload = instance.onerror = function() {
					clearPendingLoadOnNode(instance);
				});
				markNodeAsHoistable(instance);
				ownerDocument.head.appendChild(instance);
			}
		}
	}
	function preloadModule(href, options) {
		previousDispatcher.m(href, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && href) {
			var as = options && "string" === typeof options.as ? options.as : "script", preloadSelector = "link[rel=\"modulepreload\"][as=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(as) + "\"][href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]", key = preloadSelector;
			switch (as) {
				case "audioworklet":
				case "paintworklet":
				case "serviceworker":
				case "sharedworker":
				case "worker":
				case "script": key = getScriptKey(href);
			}
			if (!preloadPropsMap.has(key) && (href = assign({
				rel: "modulepreload",
				href
			}, options), preloadPropsMap.set(key, href), null === ownerDocument.querySelector(preloadSelector))) {
				switch (as) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": if (ownerDocument.querySelector(getScriptSelectorFromKey(key))) return;
				}
				as = ownerDocument.createElement("link");
				setInitialProperties(as, "link", href);
				markNodeAsHoistable(as);
				ownerDocument.head.appendChild(as);
			}
		}
	}
	function preinitStyle(href, precedence, options) {
		previousDispatcher.S(href, precedence, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && href) {
			var styles = getResourcesFromRoot(ownerDocument).hoistableStyles, key = getStyleKey(href);
			precedence = precedence || "default";
			var resource = styles.get(key);
			if (!resource) {
				var state = {
					loading: 0,
					preload: null
				};
				if (resource = ownerDocument.querySelector(getStylesheetSelectorFromKey(key))) state.loading = 5;
				else {
					href = assign({
						rel: "stylesheet",
						href,
						"data-precedence": precedence
					}, options);
					(options = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(href, options);
					var link = resource = ownerDocument.createElement("link");
					markNodeAsHoistable(link);
					setInitialProperties(link, "link", href);
					link._p = new Promise(function(resolve, reject) {
						link.onload = resolve;
						link.onerror = reject;
					});
					link.addEventListener("load", function() {
						state.loading |= 1;
					});
					link.addEventListener("error", function() {
						state.loading |= 2;
					});
					state.loading |= 4;
					insertStylesheet(resource, precedence, ownerDocument);
				}
				resource = {
					type: "stylesheet",
					instance: resource,
					count: 1,
					state
				};
				styles.set(key, resource);
			}
		}
	}
	function preinitScript(src, options) {
		previousDispatcher.X(src, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && src) {
			var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
			resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({
				src,
				async: !0
			}, options), (options = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
				type: "script",
				instance: resource,
				count: 1,
				state: null
			}, scripts.set(key, resource));
		}
	}
	function preinitModuleScript(src, options) {
		previousDispatcher.M(src, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && src) {
			var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
			resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({
				src,
				async: !0,
				type: "module"
			}, options), (options = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
				type: "script",
				instance: resource,
				count: 1,
				state: null
			}, scripts.set(key, resource));
		}
	}
	function getResource(type, currentProps, pendingProps, currentResource) {
		var JSCompiler_inline_result = (JSCompiler_inline_result = rootInstanceStackCursor.current) ? getHoistableRoot(JSCompiler_inline_result) : null;
		if (!JSCompiler_inline_result) throw Error(formatProdErrorMessage(446));
		switch (type) {
			case "meta":
			case "title": return null;
			case "style": return "string" === typeof pendingProps.precedence && "string" === typeof pendingProps.href ? (pendingProps = getStyleKey(pendingProps.href), currentProps = getResourcesFromRoot(JSCompiler_inline_result).hoistableStyles, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
				type: "style",
				instance: null,
				count: 0,
				state: null
			}, currentProps.set(pendingProps, currentResource)), currentResource) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			case "link":
				if ("stylesheet" === pendingProps.rel && "string" === typeof pendingProps.href && "string" === typeof pendingProps.precedence) {
					type = getStyleKey(pendingProps.href);
					var styles$268 = getResourcesFromRoot(JSCompiler_inline_result).hoistableStyles, resource$269 = styles$268.get(type);
					resource$269 || (JSCompiler_inline_result = JSCompiler_inline_result.ownerDocument || JSCompiler_inline_result, resource$269 = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, styles$268.set(type, resource$269), (styles$268 = JSCompiler_inline_result.querySelector(getStylesheetSelectorFromKey(type))) ? styles$268._p || (resource$269.instance = styles$268, resource$269.state.loading = 5) : (styles$268 = preloadPropsMap.get(type), styles$268 || (styles$268 = {
						rel: "preload",
						as: "style",
						href: pendingProps.href,
						crossOrigin: pendingProps.crossOrigin,
						integrity: pendingProps.integrity,
						media: pendingProps.media,
						hrefLang: pendingProps.hrefLang,
						referrerPolicy: pendingProps.referrerPolicy
					}, preloadPropsMap.set(type, styles$268)), preloadStylesheet(JSCompiler_inline_result, type, styles$268, resource$269.state)));
					if (currentProps && null === currentResource) throw Error(formatProdErrorMessage(528, ""));
					return resource$269;
				}
				if (currentProps && null !== currentResource) throw Error(formatProdErrorMessage(529, ""));
				return null;
			case "script": return currentProps = pendingProps.async, pendingProps = pendingProps.src, "string" === typeof pendingProps && currentProps && "function" !== typeof currentProps && "symbol" !== typeof currentProps ? (pendingProps = getScriptKey(pendingProps), currentProps = getResourcesFromRoot(JSCompiler_inline_result).hoistableScripts, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
				type: "script",
				instance: null,
				count: 0,
				state: null
			}, currentProps.set(pendingProps, currentResource)), currentResource) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			default: throw Error(formatProdErrorMessage(444, type));
		}
	}
	function getStyleKey(href) {
		return "href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"";
	}
	function getStylesheetSelectorFromKey(key) {
		return "link[rel=\"stylesheet\"][" + key + "]";
	}
	function stylesheetPropsFromRawProps(rawProps) {
		return assign({}, rawProps, {
			"data-precedence": rawProps.precedence,
			precedence: null
		});
	}
	function preloadStylesheet(ownerDocument, key, preloadProps, state) {
		if (key = ownerDocument.querySelector("link[rel=\"preload\"][as=\"style\"][" + key + "]")) {
			if (!0 !== key[internalLoadPendingKey]) {
				state.loading = 1;
				return;
			}
		} else key = ownerDocument.createElement("link"), key[internalLoadPendingKey] = !0, key.onload = key.onerror = clearPendingLoadOnNode.bind(null, key), setInitialProperties(key, "link", preloadProps), markNodeAsHoistable(key), ownerDocument.head.appendChild(key);
		state.preload = key;
		key.addEventListener("load", function() {
			return state.loading |= 1;
		});
		key.addEventListener("error", function() {
			return state.loading |= 2;
		});
	}
	function getScriptKey(src) {
		return "[src=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(src) + "\"]";
	}
	function getScriptSelectorFromKey(key) {
		return "script[async]" + key;
	}
	function acquireResource(hoistableRoot, resource, props) {
		resource.count++;
		if (null === resource.instance) switch (resource.type) {
			case "style":
				var instance = hoistableRoot.querySelector("style[data-href~=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(props.href) + "\"]");
				if (instance) return resource.instance = instance, markNodeAsHoistable(instance), instance;
				var styleProps = assign({}, props, {
					"data-href": props.href,
					"data-precedence": props.precedence,
					href: null,
					precedence: null
				});
				instance = (hoistableRoot.ownerDocument || hoistableRoot).createElement("style");
				markNodeAsHoistable(instance);
				setInitialProperties(instance, "style", styleProps);
				insertStylesheet(instance, props.precedence, hoistableRoot);
				return resource.instance = instance;
			case "stylesheet":
				styleProps = getStyleKey(props.href);
				var instance$274 = hoistableRoot.querySelector(getStylesheetSelectorFromKey(styleProps));
				if (instance$274) return resource.state.loading |= 4, resource.instance = instance$274, markNodeAsHoistable(instance$274), instance$274;
				instance = stylesheetPropsFromRawProps(props);
				(styleProps = preloadPropsMap.get(styleProps)) && adoptPreloadPropsForStylesheet(instance, styleProps);
				instance$274 = (hoistableRoot.ownerDocument || hoistableRoot).createElement("link");
				markNodeAsHoistable(instance$274);
				var linkInstance = instance$274;
				linkInstance._p = new Promise(function(resolve, reject) {
					linkInstance.onload = resolve;
					linkInstance.onerror = reject;
				});
				setInitialProperties(instance$274, "link", instance);
				resource.state.loading |= 4;
				insertStylesheet(instance$274, props.precedence, hoistableRoot);
				return resource.instance = instance$274;
			case "script":
				instance$274 = getScriptKey(props.src);
				if (styleProps = hoistableRoot.querySelector(getScriptSelectorFromKey(instance$274))) return resource.instance = styleProps, markNodeAsHoistable(styleProps), styleProps;
				instance = props;
				if (styleProps = preloadPropsMap.get(instance$274)) instance = assign({}, props), adoptPreloadPropsForScript(instance, styleProps);
				hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
				styleProps = hoistableRoot.createElement("script");
				markNodeAsHoistable(styleProps);
				setInitialProperties(styleProps, "link", instance);
				hoistableRoot.head.appendChild(styleProps);
				return resource.instance = styleProps;
			case "void": return null;
			default: throw Error(formatProdErrorMessage(443, resource.type));
		}
		else "stylesheet" === resource.type && 0 === (resource.state.loading & 4) && (instance = resource.instance, resource.state.loading |= 4, insertStylesheet(instance, props.precedence, hoistableRoot));
		return resource.instance;
	}
	function insertStylesheet(instance, precedence, root) {
		for (var nodes = root.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), last = nodes.length ? nodes[nodes.length - 1] : null, prior = last, i = 0; i < nodes.length; i++) {
			var node = nodes[i];
			if (node.dataset.precedence === precedence) prior = node;
			else if (prior !== last) break;
		}
		prior ? prior.parentNode.insertBefore(instance, prior.nextSibling) : (precedence = 9 === root.nodeType ? root.head : root, precedence.insertBefore(instance, precedence.firstChild));
	}
	function adoptPreloadPropsForStylesheet(stylesheetProps, preloadProps) {
		stylesheetProps.crossOrigin ??= preloadProps.crossOrigin;
		stylesheetProps.referrerPolicy ??= preloadProps.referrerPolicy;
		stylesheetProps.title ??= preloadProps.title;
	}
	function adoptPreloadPropsForScript(scriptProps, preloadProps) {
		scriptProps.crossOrigin ??= preloadProps.crossOrigin;
		scriptProps.referrerPolicy ??= preloadProps.referrerPolicy;
		scriptProps.integrity ??= preloadProps.integrity;
	}
	var tagCaches = null;
	function getHydratableHoistableCache(type, keyAttribute, ownerDocument) {
		if (null === tagCaches) {
			var cache = /* @__PURE__ */ new Map();
			var caches = tagCaches = /* @__PURE__ */ new Map();
			caches.set(ownerDocument, cache);
		} else caches = tagCaches, cache = caches.get(ownerDocument), cache || (cache = /* @__PURE__ */ new Map(), caches.set(ownerDocument, cache));
		if (cache.has(type)) return cache;
		cache.set(type, null);
		ownerDocument = ownerDocument.getElementsByTagName(type);
		for (caches = 0; caches < ownerDocument.length; caches++) {
			var node = ownerDocument[caches];
			if (!(node[internalHoistableMarker] || node[internalInstanceKey] || "link" === type && "stylesheet" === node.getAttribute("rel")) && "http://www.w3.org/2000/svg" !== node.namespaceURI) {
				var nodeKey = node.getAttribute(keyAttribute) || "";
				nodeKey = type + nodeKey;
				var existing = cache.get(nodeKey);
				existing ? existing.push(node) : cache.set(nodeKey, [node]);
			}
		}
		return cache;
	}
	function mountHoistable(hoistableRoot, type, instance) {
		hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
		hoistableRoot.head.insertBefore(instance, "title" === type ? hoistableRoot.querySelector("head > title") : null);
	}
	function isHostHoistableType(type, props, hostContext) {
		if (1 === hostContext || null != props.itemProp) return !1;
		switch (type) {
			case "meta":
			case "title": return !0;
			case "style":
				if ("string" !== typeof props.precedence || "string" !== typeof props.href || "" === props.href) break;
				return !0;
			case "link":
				if ("string" !== typeof props.rel || "string" !== typeof props.href || "" === props.href || props.onLoad || props.onError) break;
				switch (props.rel) {
					case "stylesheet": return type = props.disabled, "string" === typeof props.precedence && null == type;
					default: return !0;
				}
			case "script": if (props.async && "function" !== typeof props.async && "symbol" !== typeof props.async && !props.onLoad && !props.onError && props.src && "string" === typeof props.src) return !0;
		}
		return !1;
	}
	function maySuspendCommit(type, props) {
		return "img" === type && null != props.src && "" !== props.src && null == props.onLoad && "lazy" !== props.loading;
	}
	function preloadResource(resource) {
		return "stylesheet" === resource.type && 0 === (resource.state.loading & 3) ? !1 : !0;
	}
	function estimateImageBytes(instance) {
		return (instance.width || 100) * (instance.height || 100) * ("number" === typeof devicePixelRatio ? devicePixelRatio : 1) * .25;
	}
	function suspendInstance(state, instance) {
		"function" === typeof instance.decode && (state.imgCount++, instance.complete || (state.imgBytes += estimateImageBytes(instance), state.suspenseyImages.push(instance)), state = onUnsuspendImg.bind(state), instance.decode().then(state, state));
	}
	function suspendResource(state, hoistableRoot, resource, props) {
		if ("stylesheet" === resource.type && ("string" !== typeof props.media || !1 !== matchMedia(props.media).matches) && 0 === (resource.state.loading & 4)) {
			if (null === resource.instance) {
				var key = getStyleKey(props.href), instance = hoistableRoot.querySelector(getStylesheetSelectorFromKey(key));
				if (instance) {
					hoistableRoot = instance._p;
					null !== hoistableRoot && "object" === typeof hoistableRoot && "function" === typeof hoistableRoot.then && (state.count++, state = onUnsuspend.bind(state), hoistableRoot.then(state, state));
					resource.state.loading |= 4;
					resource.instance = instance;
					markNodeAsHoistable(instance);
					return;
				}
				instance = hoistableRoot.ownerDocument || hoistableRoot;
				props = stylesheetPropsFromRawProps(props);
				(key = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(props, key);
				instance = instance.createElement("link");
				markNodeAsHoistable(instance);
				var linkInstance = instance;
				linkInstance._p = new Promise(function(resolve, reject) {
					linkInstance.onload = resolve;
					linkInstance.onerror = reject;
				});
				setInitialProperties(instance, "link", props);
				resource.instance = instance;
			}
			null === state.stylesheets && (state.stylesheets = /* @__PURE__ */ new Map());
			state.stylesheets.set(resource, hoistableRoot);
			(hoistableRoot = resource.state.preload) && 0 === (resource.state.loading & 3) && (state.count++, resource = onUnsuspend.bind(state), hoistableRoot.addEventListener("load", resource), hoistableRoot.addEventListener("error", resource));
		}
	}
	var estimatedBytesWithinLimit = 0;
	function waitForCommitToBeReady(state, timeoutOffset) {
		state.stylesheets && 0 === state.count && insertSuspendedStylesheets(state, state.stylesheets);
		return 0 < state.count || 0 < state.imgCount ? function(commit) {
			var stylesheetTimer = setTimeout(function() {
				state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets);
				if (state.unsuspend) {
					var unsuspend = state.unsuspend;
					state.unsuspend = null;
					unsuspend();
				}
			}, 6e4 + timeoutOffset);
			0 < state.imgBytes && 0 === estimatedBytesWithinLimit && (estimatedBytesWithinLimit = 62500 * estimateBandwidth());
			var imgTimer = setTimeout(function() {
				state.waitingForImages = !1;
				if (0 === state.count && (state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets), state.unsuspend)) {
					var unsuspend = state.unsuspend;
					state.unsuspend = null;
					unsuspend();
				}
			}, (state.imgBytes > estimatedBytesWithinLimit ? 50 : 800) + timeoutOffset);
			state.unsuspend = commit;
			return function() {
				state.unsuspend = null;
				clearTimeout(stylesheetTimer);
				clearTimeout(imgTimer);
			};
		} : null;
	}
	function checkIfFullyUnsuspended(state) {
		if (0 === state.count && (0 === state.imgCount || !state.waitingForImages)) {
			if (state.stylesheets) insertSuspendedStylesheets(state, state.stylesheets);
			else if (state.unsuspend) {
				var unsuspend = state.unsuspend;
				state.unsuspend = null;
				unsuspend();
			}
		}
	}
	function onUnsuspend() {
		this.count--;
		checkIfFullyUnsuspended(this);
	}
	function onUnsuspendImg() {
		this.imgCount--;
		checkIfFullyUnsuspended(this);
	}
	var precedencesByRoot = null;
	function insertSuspendedStylesheets(state, resources) {
		state.stylesheets = null;
		null !== state.unsuspend && (state.count++, precedencesByRoot = /* @__PURE__ */ new Map(), resources.forEach(insertStylesheetIntoRoot, state), precedencesByRoot = null, onUnsuspend.call(state));
	}
	function insertStylesheetIntoRoot(root, resource) {
		if (!(resource.state.loading & 4)) {
			var precedences = precedencesByRoot.get(root);
			if (precedences) var last = precedences.get(null);
			else {
				precedences = /* @__PURE__ */ new Map();
				precedencesByRoot.set(root, precedences);
				for (var nodes = root.querySelectorAll("link[data-precedence],style[data-precedence]"), i = 0; i < nodes.length; i++) {
					var node = nodes[i];
					if ("LINK" === node.nodeName || "not all" !== node.getAttribute("media")) precedences.set(node.dataset.precedence, node), last = node;
				}
				last && precedences.set(null, last);
			}
			nodes = resource.instance;
			node = nodes.getAttribute("data-precedence");
			i = precedences.get(node) || last;
			i === last && precedences.set(null, nodes);
			precedences.set(node, nodes);
			this.count++;
			last = onUnsuspend.bind(this);
			nodes.addEventListener("load", last);
			nodes.addEventListener("error", last);
			i ? i.parentNode.insertBefore(nodes, i.nextSibling) : (root = 9 === root.nodeType ? root.head : root, root.insertBefore(nodes, root.firstChild));
			resource.state.loading |= 4;
		}
	}
	var HostTransitionContext = {
		$$typeof: REACT_CONTEXT_TYPE,
		Provider: null,
		Consumer: null,
		_currentValue: sharedNotPendingObject,
		_currentValue2: sharedNotPendingObject,
		_threadCount: 0
	};
	function FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState) {
		this.tag = 1;
		this.containerInfo = containerInfo;
		this.pingCache = this.current = this.pendingChildren = null;
		this.timeoutHandle = -1;
		this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null;
		this.callbackPriority = 0;
		this.expirationTimes = createLaneMap(-1);
		this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0;
		this.entanglements = createLaneMap(0);
		this.hiddenUpdates = createLaneMap(null);
		this.identifierPrefix = identifierPrefix;
		this.onUncaughtError = onUncaughtError;
		this.onCaughtError = onCaughtError;
		this.onRecoverableError = onRecoverableError;
		this.pooledCache = null;
		this.pooledCacheLanes = 0;
		this.formState = formState;
		this.transitionTypes = null;
		this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function createFiberRoot(containerInfo, tag, hydrate, initialChildren, hydrationCallbacks, isStrictMode, identifierPrefix, formState, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator) {
		containerInfo = new FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState);
		tag = 1;
		!0 === isStrictMode && (tag |= 24);
		isStrictMode = createFiberImplClass(3, null, null, tag);
		containerInfo.current = isStrictMode;
		isStrictMode.stateNode = containerInfo;
		tag = createCache();
		tag.refCount++;
		containerInfo.pooledCache = tag;
		tag.refCount++;
		isStrictMode.memoizedState = {
			element: initialChildren,
			isDehydrated: hydrate,
			cache: tag
		};
		initializeUpdateQueue(isStrictMode);
		return containerInfo;
	}
	function getContextForSubtree(parentComponent) {
		if (!parentComponent) return emptyContextObject;
		parentComponent = emptyContextObject;
		return parentComponent;
	}
	function updateContainerImpl(rootFiber, lane, element, container, parentComponent, callback) {
		parentComponent = getContextForSubtree(parentComponent);
		null === container.context ? container.context = parentComponent : container.pendingContext = parentComponent;
		container = createUpdate(lane);
		container.payload = { element };
		callback = void 0 === callback ? null : callback;
		null !== callback && (container.callback = callback);
		element = enqueueUpdate(rootFiber, container, lane);
		null !== element && (scheduleUpdateOnFiber(element, rootFiber, lane), entangleTransitions(element, rootFiber, lane));
	}
	function markRetryLaneImpl(fiber, retryLane) {
		fiber = fiber.memoizedState;
		if (null !== fiber && null !== fiber.dehydrated) {
			var a = fiber.retryLane;
			fiber.retryLane = 0 !== a && a < retryLane ? a : retryLane;
		}
	}
	function markRetryLaneIfNotHydrated(fiber, retryLane) {
		markRetryLaneImpl(fiber, retryLane);
		(fiber = fiber.alternate) && markRetryLaneImpl(fiber, retryLane);
	}
	function attemptContinuousHydration(fiber) {
		if (13 === fiber.tag || 31 === fiber.tag) {
			var root = enqueueConcurrentRenderForLane(fiber, 67108864);
			null !== root && scheduleUpdateOnFiber(root, fiber, 67108864);
			markRetryLaneIfNotHydrated(fiber, 67108864);
		}
	}
	function attemptHydrationAtCurrentPriority(fiber) {
		if (13 === fiber.tag || 31 === fiber.tag) {
			var lane = requestUpdateLane();
			lane = getBumpedLaneForHydrationByLane(lane);
			var root = enqueueConcurrentRenderForLane(fiber, lane);
			null !== root && scheduleUpdateOnFiber(root, fiber, lane);
			markRetryLaneIfNotHydrated(fiber, lane);
		}
	}
	var _enabled = !0;
	function dispatchDiscreteEvent(domEventName, eventSystemFlags, container, nativeEvent) {
		var prevTransition = ReactSharedInternals.T;
		ReactSharedInternals.T = null;
		var previousPriority = ReactDOMSharedInternals.p;
		try {
			ReactDOMSharedInternals.p = 2, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
		} finally {
			ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
		}
	}
	function dispatchContinuousEvent(domEventName, eventSystemFlags, container, nativeEvent) {
		var prevTransition = ReactSharedInternals.T;
		ReactSharedInternals.T = null;
		var previousPriority = ReactDOMSharedInternals.p;
		try {
			ReactDOMSharedInternals.p = 8, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
		} finally {
			ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
		}
	}
	function dispatchEvent(domEventName, eventSystemFlags, targetContainer, nativeEvent) {
		if (_enabled) {
			var blockedOn = findInstanceBlockingEvent(nativeEvent);
			if (null === blockedOn) dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, return_targetInst, targetContainer), clearIfContinuousEvent(domEventName, nativeEvent);
			else if (queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent)) nativeEvent.stopPropagation();
			else if (clearIfContinuousEvent(domEventName, nativeEvent), eventSystemFlags & 4 && -1 < discreteReplayableEvents.indexOf(domEventName)) {
				for (; null !== blockedOn;) {
					var fiber = getInstanceFromNode(blockedOn);
					if (null !== fiber) switch (fiber.tag) {
						case 3:
							fiber = fiber.stateNode;
							if (fiber.current.memoizedState.isDehydrated) {
								var lanes = getHighestPriorityLanes(fiber.pendingLanes);
								if (0 !== lanes) {
									var root = fiber;
									root.pendingLanes |= 2;
									for (root.entangledLanes |= 2; lanes;) {
										var lane = 1 << 31 - clz32(lanes);
										root.entanglements[1] |= lane;
										lanes &= ~lane;
									}
									ensureRootIsScheduled(fiber);
									0 === (executionContext & 6) && (workInProgressRootRenderTargetTime = now() + 500, flushSyncWorkAcrossRoots_impl(0, !1));
								}
							}
							break;
						case 31:
						case 13: root = enqueueConcurrentRenderForLane(fiber, 2), null !== root && scheduleUpdateOnFiber(root, fiber, 2), flushSyncWork$1(), markRetryLaneIfNotHydrated(fiber, 2);
					}
					fiber = findInstanceBlockingEvent(nativeEvent);
					null === fiber && dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, return_targetInst, targetContainer);
					if (fiber === blockedOn) break;
					blockedOn = fiber;
				}
				null !== blockedOn && nativeEvent.stopPropagation();
			} else dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, null, targetContainer);
		}
	}
	function findInstanceBlockingEvent(nativeEvent) {
		nativeEvent = getEventTarget(nativeEvent);
		return findInstanceBlockingTarget(nativeEvent);
	}
	var return_targetInst = null;
	function findInstanceBlockingTarget(targetNode) {
		return_targetInst = null;
		targetNode = getClosestInstanceFromNode(targetNode);
		if (null !== targetNode) {
			var nearestMounted = getNearestMountedFiber(targetNode);
			if (null === nearestMounted) targetNode = null;
			else {
				var tag = nearestMounted.tag;
				if (13 === tag) {
					targetNode = getSuspenseInstanceFromFiber(nearestMounted);
					if (null !== targetNode) return targetNode;
					targetNode = null;
				} else if (31 === tag) {
					targetNode = getActivityInstanceFromFiber(nearestMounted);
					if (null !== targetNode) return targetNode;
					targetNode = null;
				} else if (3 === tag) {
					if (nearestMounted.stateNode.current.memoizedState.isDehydrated) return 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
					targetNode = null;
				} else nearestMounted !== targetNode && (targetNode = null);
			}
		}
		return_targetInst = targetNode;
		return null;
	}
	function getEventPriority(domEventName) {
		switch (domEventName) {
			case "beforetoggle":
			case "cancel":
			case "click":
			case "close":
			case "contextmenu":
			case "copy":
			case "cut":
			case "auxclick":
			case "dblclick":
			case "dragend":
			case "dragstart":
			case "drop":
			case "focusin":
			case "focusout":
			case "input":
			case "invalid":
			case "keydown":
			case "keypress":
			case "keyup":
			case "mousedown":
			case "mouseup":
			case "paste":
			case "pause":
			case "play":
			case "pointercancel":
			case "pointerdown":
			case "pointerup":
			case "ratechange":
			case "reset":
			case "seeked":
			case "submit":
			case "toggle":
			case "touchcancel":
			case "touchend":
			case "touchstart":
			case "volumechange":
			case "change":
			case "selectionchange":
			case "textInput":
			case "compositionstart":
			case "compositionend":
			case "compositionupdate":
			case "beforeblur":
			case "afterblur":
			case "beforeinput":
			case "blur":
			case "fullscreenchange":
			case "fullscreenerror":
			case "focus":
			case "hashchange":
			case "popstate":
			case "select":
			case "selectstart": return 2;
			case "drag":
			case "dragenter":
			case "dragexit":
			case "dragleave":
			case "dragover":
			case "mousemove":
			case "mouseout":
			case "mouseover":
			case "pointermove":
			case "pointerout":
			case "pointerover":
			case "resize":
			case "scroll":
			case "touchmove":
			case "wheel":
			case "mouseenter":
			case "mouseleave":
			case "pointerenter":
			case "pointerleave": return 8;
			case "message": switch (getCurrentPriorityLevel()) {
				case ImmediatePriority: return 2;
				case UserBlockingPriority: return 8;
				case NormalPriority$1:
				case LowPriority: return 32;
				case IdlePriority: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var hasScheduledReplayAttempt = !1, queuedFocus = null, queuedDrag = null, queuedMouse = null, queuedPointers = /* @__PURE__ */ new Map(), queuedPointerCaptures = /* @__PURE__ */ new Map(), queuedExplicitHydrationTargets = [], discreteReplayableEvents = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function clearIfContinuousEvent(domEventName, nativeEvent) {
		switch (domEventName) {
			case "focusin":
			case "focusout":
				queuedFocus = null;
				break;
			case "dragenter":
			case "dragleave":
				queuedDrag = null;
				break;
			case "mouseover":
			case "mouseout":
				queuedMouse = null;
				break;
			case "pointerover":
			case "pointerout":
				queuedPointers.delete(nativeEvent.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": queuedPointerCaptures.delete(nativeEvent.pointerId);
		}
	}
	function accumulateOrCreateContinuousQueuedReplayableEvent(existingQueuedEvent, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
		if (null === existingQueuedEvent || existingQueuedEvent.nativeEvent !== nativeEvent) return existingQueuedEvent = {
			blockedOn,
			domEventName,
			eventSystemFlags,
			nativeEvent,
			targetContainers: [targetContainer]
		}, null !== blockedOn && (blockedOn = getInstanceFromNode(blockedOn), null !== blockedOn && attemptContinuousHydration(blockedOn)), existingQueuedEvent;
		existingQueuedEvent.eventSystemFlags |= eventSystemFlags;
		blockedOn = existingQueuedEvent.targetContainers;
		null !== targetContainer && -1 === blockedOn.indexOf(targetContainer) && blockedOn.push(targetContainer);
		return existingQueuedEvent;
	}
	function queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
		switch (domEventName) {
			case "focusin": return queuedFocus = accumulateOrCreateContinuousQueuedReplayableEvent(queuedFocus, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
			case "dragenter": return queuedDrag = accumulateOrCreateContinuousQueuedReplayableEvent(queuedDrag, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
			case "mouseover": return queuedMouse = accumulateOrCreateContinuousQueuedReplayableEvent(queuedMouse, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
			case "pointerover":
				var pointerId = nativeEvent.pointerId;
				queuedPointers.set(pointerId, accumulateOrCreateContinuousQueuedReplayableEvent(queuedPointers.get(pointerId) || null, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent));
				return !0;
			case "gotpointercapture": return pointerId = nativeEvent.pointerId, queuedPointerCaptures.set(pointerId, accumulateOrCreateContinuousQueuedReplayableEvent(queuedPointerCaptures.get(pointerId) || null, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent)), !0;
		}
		return !1;
	}
	function attemptExplicitHydrationTarget(queuedTarget) {
		var targetInst = getClosestInstanceFromNode(queuedTarget.target);
		if (null !== targetInst) {
			var nearestMounted = getNearestMountedFiber(targetInst);
			if (null !== nearestMounted) {
				if (targetInst = nearestMounted.tag, 13 === targetInst) {
					if (targetInst = getSuspenseInstanceFromFiber(nearestMounted), null !== targetInst) {
						queuedTarget.blockedOn = targetInst;
						runWithPriority(queuedTarget.priority, function() {
							attemptHydrationAtCurrentPriority(nearestMounted);
						});
						return;
					}
				} else if (31 === targetInst) {
					if (targetInst = getActivityInstanceFromFiber(nearestMounted), null !== targetInst) {
						queuedTarget.blockedOn = targetInst;
						runWithPriority(queuedTarget.priority, function() {
							attemptHydrationAtCurrentPriority(nearestMounted);
						});
						return;
					}
				} else if (3 === targetInst && nearestMounted.stateNode.current.memoizedState.isDehydrated) {
					queuedTarget.blockedOn = 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
					return;
				}
			}
		}
		queuedTarget.blockedOn = null;
	}
	function attemptReplayContinuousQueuedEvent(queuedEvent) {
		if (null !== queuedEvent.blockedOn) return !1;
		for (var targetContainers = queuedEvent.targetContainers; 0 < targetContainers.length;) {
			var nextBlockedOn = findInstanceBlockingEvent(queuedEvent.nativeEvent);
			if (null === nextBlockedOn) {
				nextBlockedOn = queuedEvent.nativeEvent;
				var nativeEventClone = new nextBlockedOn.constructor(nextBlockedOn.type, nextBlockedOn);
				currentReplayingEvent = nativeEventClone;
				nextBlockedOn.target.dispatchEvent(nativeEventClone);
				currentReplayingEvent = null;
			} else return targetContainers = getInstanceFromNode(nextBlockedOn), null !== targetContainers && attemptContinuousHydration(targetContainers), queuedEvent.blockedOn = nextBlockedOn, !1;
			targetContainers.shift();
		}
		return !0;
	}
	function attemptReplayContinuousQueuedEventInMap(queuedEvent, key, map) {
		attemptReplayContinuousQueuedEvent(queuedEvent) && map.delete(key);
	}
	function replayUnblockedEvents() {
		hasScheduledReplayAttempt = !1;
		null !== queuedFocus && attemptReplayContinuousQueuedEvent(queuedFocus) && (queuedFocus = null);
		null !== queuedDrag && attemptReplayContinuousQueuedEvent(queuedDrag) && (queuedDrag = null);
		null !== queuedMouse && attemptReplayContinuousQueuedEvent(queuedMouse) && (queuedMouse = null);
		queuedPointers.forEach(attemptReplayContinuousQueuedEventInMap);
		queuedPointerCaptures.forEach(attemptReplayContinuousQueuedEventInMap);
	}
	function scheduleCallbackIfUnblocked(queuedEvent, unblocked) {
		queuedEvent.blockedOn === unblocked && (queuedEvent.blockedOn = null, hasScheduledReplayAttempt || (hasScheduledReplayAttempt = !0, Scheduler.unstable_scheduleCallback(Scheduler.unstable_NormalPriority, replayUnblockedEvents)));
	}
	var lastScheduledReplayQueue = null;
	function scheduleReplayQueueIfNeeded(formReplayingQueue) {
		lastScheduledReplayQueue !== formReplayingQueue && (lastScheduledReplayQueue = formReplayingQueue, Scheduler.unstable_scheduleCallback(Scheduler.unstable_NormalPriority, function() {
			lastScheduledReplayQueue === formReplayingQueue && (lastScheduledReplayQueue = null);
			for (var i = 0; i < formReplayingQueue.length; i += 3) {
				var form = formReplayingQueue[i], submitterOrAction = formReplayingQueue[i + 1], formData = formReplayingQueue[i + 2];
				if ("function" !== typeof submitterOrAction) if (null === findInstanceBlockingTarget(submitterOrAction || form)) continue;
				else break;
				var formInst = getInstanceFromNode(form);
				null !== formInst && (formReplayingQueue.splice(i, 3), i -= 3, startHostTransition(formInst, {
					pending: !0,
					data: formData,
					method: form.method,
					action: submitterOrAction
				}, submitterOrAction, formData));
			}
		}));
	}
	function retryIfBlockedOn(unblocked) {
		function unblock(queuedEvent) {
			return scheduleCallbackIfUnblocked(queuedEvent, unblocked);
		}
		null !== queuedFocus && scheduleCallbackIfUnblocked(queuedFocus, unblocked);
		null !== queuedDrag && scheduleCallbackIfUnblocked(queuedDrag, unblocked);
		null !== queuedMouse && scheduleCallbackIfUnblocked(queuedMouse, unblocked);
		queuedPointers.forEach(unblock);
		queuedPointerCaptures.forEach(unblock);
		for (var i = 0; i < queuedExplicitHydrationTargets.length; i++) {
			var queuedTarget = queuedExplicitHydrationTargets[i];
			queuedTarget.blockedOn === unblocked && (queuedTarget.blockedOn = null);
		}
		for (; 0 < queuedExplicitHydrationTargets.length && (i = queuedExplicitHydrationTargets[0], null === i.blockedOn);) attemptExplicitHydrationTarget(i), null === i.blockedOn && queuedExplicitHydrationTargets.shift();
		i = (unblocked.ownerDocument || unblocked).$$reactFormReplay;
		if (null != i) for (queuedTarget = 0; queuedTarget < i.length; queuedTarget += 3) {
			var form = i[queuedTarget], submitterOrAction = i[queuedTarget + 1], formProps = form[internalPropsKey] || null;
			if ("function" === typeof submitterOrAction) formProps || scheduleReplayQueueIfNeeded(i);
			else if (formProps) {
				var action = null;
				if (submitterOrAction && submitterOrAction.hasAttribute("formAction")) {
					if (form = submitterOrAction, formProps = submitterOrAction[internalPropsKey] || null) action = formProps.formAction;
					else if (null !== findInstanceBlockingTarget(form)) continue;
				} else action = formProps.action;
				"function" === typeof action ? i[queuedTarget + 1] = action : (i.splice(queuedTarget, 3), queuedTarget -= 3);
				scheduleReplayQueueIfNeeded(i);
			}
		}
	}
	function defaultOnDefaultTransitionIndicator() {
		function handleNavigate(event) {
			event.canIntercept && "react-transition" === event.info && event.intercept({
				handler: function() {
					return new Promise(function(resolve) {
						return pendingResolve = resolve;
					});
				},
				focusReset: "manual",
				scroll: "manual"
			});
		}
		function handleNavigateComplete() {
			null !== pendingResolve && (pendingResolve(), pendingResolve = null);
			isCancelled || setTimeout(startFakeNavigation, 20);
		}
		function startFakeNavigation() {
			if (!isCancelled && !navigation.transition) {
				var currentEntry = navigation.currentEntry;
				currentEntry && null != currentEntry.url && navigation.navigate(currentEntry.url, {
					state: currentEntry.getState(),
					info: "react-transition",
					history: "replace"
				});
			}
		}
		if ("object" === typeof navigation) {
			var isCancelled = !1, pendingResolve = null;
			navigation.addEventListener("navigate", handleNavigate);
			navigation.addEventListener("navigatesuccess", handleNavigateComplete);
			navigation.addEventListener("navigateerror", handleNavigateComplete);
			setTimeout(startFakeNavigation, 100);
			return function() {
				isCancelled = !0;
				navigation.removeEventListener("navigate", handleNavigate);
				navigation.removeEventListener("navigatesuccess", handleNavigateComplete);
				navigation.removeEventListener("navigateerror", handleNavigateComplete);
				null !== pendingResolve && (pendingResolve(), pendingResolve = null);
			};
		}
	}
	function ReactDOMRoot(internalRoot) {
		this._internalRoot = internalRoot;
	}
	ReactDOMHydrationRoot.prototype.render = ReactDOMRoot.prototype.render = function(children) {
		var root = this._internalRoot;
		if (null === root) throw Error(formatProdErrorMessage(409));
		updateContainerImpl(root.current, requestUpdateLane(), children, root, null, null);
	};
	ReactDOMHydrationRoot.prototype.unmount = ReactDOMRoot.prototype.unmount = function() {
		var root = this._internalRoot;
		if (null !== root) {
			this._internalRoot = null;
			var container = root.containerInfo;
			updateContainerImpl(root.current, 2, null, root, null, null);
			flushSyncWork$1();
			container[internalContainerInstanceKey] = null;
		}
	};
	function ReactDOMHydrationRoot(internalRoot) {
		this._internalRoot = internalRoot;
	}
	ReactDOMHydrationRoot.prototype.unstable_scheduleHydration = function(target) {
		if (target) {
			var updatePriority = resolveUpdatePriority();
			target = {
				blockedOn: null,
				target,
				priority: updatePriority
			};
			for (var i = 0; i < queuedExplicitHydrationTargets.length && 0 !== updatePriority && updatePriority < queuedExplicitHydrationTargets[i].priority; i++);
			queuedExplicitHydrationTargets.splice(i, 0, target);
			0 === i && attemptExplicitHydrationTarget(target);
		}
	};
	var isomorphicReactPackageVersion$jscomp$inline_2043 = React.version;
	if ("19.3.1" !== isomorphicReactPackageVersion$jscomp$inline_2043) throw Error(formatProdErrorMessage(527, isomorphicReactPackageVersion$jscomp$inline_2043, "19.3.1"));
	ReactDOMSharedInternals.findDOMNode = function(componentOrElement) {
		var fiber = componentOrElement._reactInternals;
		if (void 0 === fiber) {
			if ("function" === typeof componentOrElement.render) throw Error(formatProdErrorMessage(188));
			componentOrElement = Object.keys(componentOrElement).join(",");
			throw Error(formatProdErrorMessage(268, componentOrElement));
		}
		componentOrElement = findCurrentFiberUsingSlowPath(fiber);
		componentOrElement = null !== componentOrElement ? findCurrentHostFiberImpl(componentOrElement) : null;
		componentOrElement = null === componentOrElement ? null : componentOrElement.stateNode;
		return componentOrElement;
	};
	var internals$jscomp$inline_2586 = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: ReactSharedInternals,
		reconcilerVersion: "19.3.1"
	};
	if ("undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__) {
		var hook$jscomp$inline_2587 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!hook$jscomp$inline_2587.isDisabled && hook$jscomp$inline_2587.supportsFiber) try {
			rendererID = hook$jscomp$inline_2587.inject(internals$jscomp$inline_2586), injectedHook = hook$jscomp$inline_2587;
		} catch (err) {}
	}
	exports.createRoot = function(container, options) {
		if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
		var isStrictMode = !1, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError;
		null !== options && void 0 !== options && (!0 === options.unstable_strictMode && (isStrictMode = !0), void 0 !== options.identifierPrefix && (identifierPrefix = options.identifierPrefix), void 0 !== options.onUncaughtError && (onUncaughtError = options.onUncaughtError), void 0 !== options.onCaughtError && (onCaughtError = options.onCaughtError), void 0 !== options.onRecoverableError && (onRecoverableError = options.onRecoverableError));
		options = createFiberRoot(container, 1, !1, null, null, isStrictMode, identifierPrefix, null, onUncaughtError, onCaughtError, onRecoverableError, defaultOnDefaultTransitionIndicator);
		container[internalContainerInstanceKey] = options.current;
		listenToAllSupportedEvents(container);
		return new ReactDOMRoot(options);
	};
}));
// node_modules/react-dom/client.js
var require_client = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function checkDCE() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") return;
		try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
		} catch (err) {
			console.error(err);
		}
	}
	checkDCE();
	module.exports = require_react_dom_client_production();
}));
// node_modules/lucide-react/dist/esm/shared/src/utils.js
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
var toCamelCase = (string) => string.replace(/^([A-Z])|[\s-_]+(\w)/g, (match, p1, p2) => p2 ? p2.toUpperCase() : p1.toLowerCase());
var toPascalCase = (string) => {
	const camelCase = toCamelCase(string);
	return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
};
var mergeClasses = (...classes) => classes.filter((className, index, array) => {
	return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
}).join(" ").trim();
var hasA11yProp = (props) => {
	for (const prop in props) if (prop.startsWith("aria-") || prop === "role" || prop === "title") return true;
};
// node_modules/lucide-react/dist/esm/defaultAttributes.js
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var defaultAttributes = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 2,
	strokeLinecap: "round",
	strokeLinejoin: "round"
};
// node_modules/lucide-react/dist/esm/Icon.js
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var import_react = require_react();
var Icon = import_react.forwardRef(({ color = "currentColor", size = 24, strokeWidth = 2, absoluteStrokeWidth, className = "", children, iconNode, ...rest }, ref) => import_react.createElement("svg", {
	ref,
	...defaultAttributes,
	width: size,
	height: size,
	stroke: color,
	strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
	className: mergeClasses("lucide", className),
	...!children && !hasA11yProp(rest) && { "aria-hidden": "true" },
	...rest
}, [...iconNode.map(([tag, attrs]) => import_react.createElement(tag, attrs)), ...Array.isArray(children) ? children : [children]]));
// node_modules/lucide-react/dist/esm/createLucideIcon.js
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var createLucideIcon = (iconName, iconNode) => {
	const Component = import_react.forwardRef(({ className, ...props }, ref) => import_react.createElement(Icon, {
		ref,
		iconNode,
		className: mergeClasses(`lucide-${toKebabCase(toPascalCase(iconName))}`, `lucide-${iconName}`, className),
		...props
	}));
	Component.displayName = toPascalCase(iconName);
	return Component;
};
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ArrowRight = createLucideIcon("arrow-right", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}], ["path", {
	d: "m12 5 7 7-7 7",
	key: "xquz4c"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var BellOff = createLucideIcon("bell-off", [
	["path", {
		d: "M10.268 21a2 2 0 0 0 3.464 0",
		key: "vwvbt9"
	}],
	["path", {
		d: "M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742",
		key: "178tsu"
	}],
	["path", {
		d: "m2 2 20 20",
		key: "1ooewy"
	}],
	["path", {
		d: "M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05",
		key: "1hqiys"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Bell = createLucideIcon("bell", [["path", {
	d: "M10.268 21a2 2 0 0 0 3.464 0",
	key: "vwvbt9"
}], ["path", {
	d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",
	key: "11g9vi"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var BookMarked = createLucideIcon("book-marked", [["path", {
	d: "M10 2v8l3-3 3 3V2",
	key: "sqw3rj"
}], ["path", {
	d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20",
	key: "k3hazp"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var BookOpen = createLucideIcon("book-open", [["path", {
	d: "M12 7v14",
	key: "1akyts"
}], ["path", {
	d: "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
	key: "ruj8y"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Bookmark = createLucideIcon("bookmark", [["path", {
	d: "m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z",
	key: "1fy3hk"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Calendar = createLucideIcon("calendar", [
	["path", {
		d: "M8 2v4",
		key: "1cmpym"
	}],
	["path", {
		d: "M16 2v4",
		key: "4m81vk"
	}],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "4",
		rx: "2",
		key: "1hopcy"
	}],
	["path", {
		d: "M3 10h18",
		key: "8toen8"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Check = createLucideIcon("check", [["path", {
	d: "M20 6 9 17l-5-5",
	key: "1gmf2c"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ChevronLeft = createLucideIcon("chevron-left", [["path", {
	d: "m15 18-6-6 6-6",
	key: "1wnfg3"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var CircleAlert = createLucideIcon("circle-alert", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "8",
		y2: "12",
		key: "1pkeuh"
	}],
	["line", {
		x1: "12",
		x2: "12.01",
		y1: "16",
		y2: "16",
		key: "4dfq90"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var CircleCheck = createLucideIcon("circle-check", [["circle", {
	cx: "12",
	cy: "12",
	r: "10",
	key: "1mglay"
}], ["path", {
	d: "m9 12 2 2 4-4",
	key: "dzmm74"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Compass = createLucideIcon("compass", [["path", {
	d: "m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z",
	key: "9ktpf1"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "10",
	key: "1mglay"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Database = createLucideIcon("database", [
	["ellipse", {
		cx: "12",
		cy: "5",
		rx: "9",
		ry: "3",
		key: "msslwz"
	}],
	["path", {
		d: "M3 5V19A9 3 0 0 0 21 19V5",
		key: "1wlel7"
	}],
	["path", {
		d: "M3 12A9 3 0 0 0 21 12",
		key: "mv7ke4"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Download = createLucideIcon("download", [
	["path", {
		d: "M12 15V3",
		key: "m9g1x1"
	}],
	["path", {
		d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
		key: "ih7n3h"
	}],
	["path", {
		d: "m7 10 5 5 5-5",
		key: "brsn70"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ExternalLink = createLucideIcon("external-link", [
	["path", {
		d: "M15 3h6v6",
		key: "1q9fwt"
	}],
	["path", {
		d: "M10 14 21 3",
		key: "gplh6r"
	}],
	["path", {
		d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
		key: "a6xqqp"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var House = createLucideIcon("house", [["path", {
	d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8",
	key: "5wwlr5"
}], ["path", {
	d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
	key: "r6nss1"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Info = createLucideIcon("info", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}],
	["path", {
		d: "M12 16v-4",
		key: "1dtifu"
	}],
	["path", {
		d: "M12 8h.01",
		key: "e9boi3"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Library = createLucideIcon("library", [
	["path", {
		d: "m16 6 4 14",
		key: "ji33uf"
	}],
	["path", {
		d: "M12 6v14",
		key: "1n7gus"
	}],
	["path", {
		d: "M8 8v12",
		key: "1gg7y9"
	}],
	["path", {
		d: "M4 4v16",
		key: "6qkkli"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var LoaderCircle = createLucideIcon("loader-circle", [["path", {
	d: "M21 12a9 9 0 1 1-6.219-8.56",
	key: "13zald"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var MapPin = createLucideIcon("map-pin", [["path", {
	d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",
	key: "1r0f0z"
}], ["circle", {
	cx: "12",
	cy: "10",
	r: "3",
	key: "ilqhr7"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Moon = createLucideIcon("moon", [["path", {
	d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
	key: "kfwtm"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Music2 = createLucideIcon("music-2", [["circle", {
	cx: "8",
	cy: "18",
	r: "4",
	key: "1fc0mg"
}], ["path", {
	d: "M12 18V2l7 4",
	key: "g04rme"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Navigation = createLucideIcon("navigation", [["polygon", {
	points: "3 11 22 2 13 21 11 13 3 11",
	key: "1ltx0t"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Pause = createLucideIcon("pause", [["rect", {
	x: "14",
	y: "3",
	width: "5",
	height: "18",
	rx: "1",
	key: "kaeet6"
}], ["rect", {
	x: "5",
	y: "3",
	width: "5",
	height: "18",
	rx: "1",
	key: "1wsw3u"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Play = createLucideIcon("play", [["path", {
	d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
	key: "10ikf1"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Plus = createLucideIcon("plus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}], ["path", {
	d: "M12 5v14",
	key: "s699le"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var RotateCcw = createLucideIcon("rotate-ccw", [["path", {
	d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
	key: "1357e3"
}], ["path", {
	d: "M3 3v5h5",
	key: "1xhq8a"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Scale = createLucideIcon("scale", [
	["path", {
		d: "m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z",
		key: "7g6ntu"
	}],
	["path", {
		d: "m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z",
		key: "ijws7r"
	}],
	["path", {
		d: "M7 21h10",
		key: "1b0cd5"
	}],
	["path", {
		d: "M12 3v18",
		key: "108xh3"
	}],
	["path", {
		d: "M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2",
		key: "3gwbw2"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ScrollText = createLucideIcon("scroll-text", [
	["path", {
		d: "M15 12h-5",
		key: "r7krc0"
	}],
	["path", {
		d: "M15 8h-5",
		key: "1khuty"
	}],
	["path", {
		d: "M19 17V5a2 2 0 0 0-2-2H4",
		key: "zz82l3"
	}],
	["path", {
		d: "M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3",
		key: "1ph1d7"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Search = createLucideIcon("search", [["path", {
	d: "m21 21-4.34-4.34",
	key: "14j7rj"
}], ["circle", {
	cx: "11",
	cy: "11",
	r: "8",
	key: "4ej97u"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Send = createLucideIcon("send", [["path", {
	d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
	key: "1ffxy3"
}], ["path", {
	d: "m21.854 2.147-10.94 10.939",
	key: "12cjpa"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Settings = createLucideIcon("settings", [["path", {
	d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
	key: "1i5ecw"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "3",
	key: "1v7zrd"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ShieldCheck = createLucideIcon("shield-check", [["path", {
	d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
	key: "oel41y"
}], ["path", {
	d: "m9 12 2 2 4-4",
	key: "dzmm74"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Sparkles = createLucideIcon("sparkles", [
	["path", {
		d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
		key: "1s2grr"
	}],
	["path", {
		d: "M20 2v4",
		key: "1rf3ol"
	}],
	["path", {
		d: "M22 4h-4",
		key: "gwowj6"
	}],
	["circle", {
		cx: "4",
		cy: "20",
		r: "2",
		key: "6kqj1y"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Sun = createLucideIcon("sun", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "4",
		key: "4exip2"
	}],
	["path", {
		d: "M12 2v2",
		key: "tus03m"
	}],
	["path", {
		d: "M12 20v2",
		key: "1lh1kg"
	}],
	["path", {
		d: "m4.93 4.93 1.41 1.41",
		key: "149t6j"
	}],
	["path", {
		d: "m17.66 17.66 1.41 1.41",
		key: "ptbguv"
	}],
	["path", {
		d: "M2 12h2",
		key: "1t8f8n"
	}],
	["path", {
		d: "M20 12h2",
		key: "1q8mjw"
	}],
	["path", {
		d: "m6.34 17.66-1.41 1.41",
		key: "1m8zz5"
	}],
	["path", {
		d: "m19.07 4.93-1.41 1.41",
		key: "1shlcs"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Sunrise = createLucideIcon("sunrise", [
	["path", {
		d: "M12 2v8",
		key: "1q4o3n"
	}],
	["path", {
		d: "m4.93 10.93 1.41 1.41",
		key: "2a7f42"
	}],
	["path", {
		d: "M2 18h2",
		key: "j10viu"
	}],
	["path", {
		d: "M20 18h2",
		key: "wocana"
	}],
	["path", {
		d: "m19.07 10.93-1.41 1.41",
		key: "15zs5n"
	}],
	["path", {
		d: "M22 22H2",
		key: "19qnx5"
	}],
	["path", {
		d: "m8 6 4-4 4 4",
		key: "ybng9g"
	}],
	["path", {
		d: "M16 18a4 4 0 0 0-8 0",
		key: "1lzouq"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Trash2 = createLucideIcon("trash-2", [
	["path", {
		d: "M10 11v6",
		key: "nco0om"
	}],
	["path", {
		d: "M14 11v6",
		key: "outv1u"
	}],
	["path", {
		d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
		key: "miytrc"
	}],
	["path", {
		d: "M3 6h18",
		key: "d0wm0j"
	}],
	["path", {
		d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
		key: "e791ji"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var TriangleAlert = createLucideIcon("triangle-alert", [
	["path", {
		d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
		key: "wmoenq"
	}],
	["path", {
		d: "M12 9v4",
		key: "juzpu7"
	}],
	["path", {
		d: "M12 17h.01",
		key: "p32p05"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Upload = createLucideIcon("upload", [
	["path", {
		d: "M12 3v12",
		key: "1x0j5s"
	}],
	["path", {
		d: "m17 8-5-5-5 5",
		key: "7q97r8"
	}],
	["path", {
		d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
		key: "ih7n3h"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Vibrate = createLucideIcon("vibrate", [
	["path", {
		d: "m2 8 2 2-2 2 2 2-2 2",
		key: "sv1b1"
	}],
	["path", {
		d: "m22 8-2 2 2 2-2 2 2 2",
		key: "101i4y"
	}],
	["rect", {
		width: "8",
		height: "14",
		x: "8",
		y: "5",
		rx: "1",
		key: "1oyrl4"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Volume2 = createLucideIcon("volume-2", [
	["path", {
		d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",
		key: "uqj9uw"
	}],
	["path", {
		d: "M16 9a5 5 0 0 1 0 6",
		key: "1q6k2b"
	}],
	["path", {
		d: "M19.364 18.364a9 9 0 0 0 0-12.728",
		key: "ijwkga"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var WifiOff = createLucideIcon("wifi-off", [
	["path", {
		d: "M12 20h.01",
		key: "zekei9"
	}],
	["path", {
		d: "M8.5 16.429a5 5 0 0 1 7 0",
		key: "1bycff"
	}],
	["path", {
		d: "M5 12.859a10 10 0 0 1 5.17-2.69",
		key: "1dl1wf"
	}],
	["path", {
		d: "M19 12.859a10 10 0 0 0-2.007-1.523",
		key: "4k23kn"
	}],
	["path", {
		d: "M2 8.82a15 15 0 0 1 4.177-2.643",
		key: "1grhjp"
	}],
	["path", {
		d: "M22 8.82a15 15 0 0 0-11.288-3.764",
		key: "z3jwby"
	}],
	["path", {
		d: "m2 2 20 20",
		key: "1ooewy"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var X = createLucideIcon("x", [["path", {
	d: "M18 6 6 18",
	key: "1bl5f8"
}], ["path", {
	d: "m6 6 12 12",
	key: "d8bk6v"
}]]);
// src/lib/storage.ts
var import_client = require_client();
var DEFAULT_LOCATION_PRESETS = [
	{
		id: "dhaka",
		nameEn: "Dhaka",
		nameBn: "ঢাকা",
		country: "Bangladesh",
		lat: 23.8103,
		lng: 90.4125,
		timezone: "Asia/Dhaka"
	},
	{
		id: "chattogram",
		nameEn: "Chattogram",
		nameBn: "চট্টগ্রাম",
		country: "Bangladesh",
		lat: 22.3569,
		lng: 91.7832,
		timezone: "Asia/Dhaka"
	},
	{
		id: "sylhet",
		nameEn: "Sylhet",
		nameBn: "সিলেট",
		country: "Bangladesh",
		lat: 24.8949,
		lng: 91.8687,
		timezone: "Asia/Dhaka"
	},
	{
		id: "rajshahi",
		nameEn: "Rajshahi",
		nameBn: "রাজশাহী",
		country: "Bangladesh",
		lat: 24.3745,
		lng: 88.6042,
		timezone: "Asia/Dhaka"
	},
	{
		id: "khulna",
		nameEn: "Khulna",
		nameBn: "খুলনা",
		country: "Bangladesh",
		lat: 22.8456,
		lng: 89.5403,
		timezone: "Asia/Dhaka"
	},
	{
		id: "barishal",
		nameEn: "Barishal",
		nameBn: "বরিশাল",
		country: "Bangladesh",
		lat: 22.701,
		lng: 90.3535,
		timezone: "Asia/Dhaka"
	},
	{
		id: "rangpur",
		nameEn: "Rangpur",
		nameBn: "রংপুর",
		country: "Bangladesh",
		lat: 25.7439,
		lng: 89.2752,
		timezone: "Asia/Dhaka"
	},
	{
		id: "mymensingh",
		nameEn: "Mymensingh",
		nameBn: "ময়মনসিংহ",
		country: "Bangladesh",
		lat: 24.7471,
		lng: 90.4203,
		timezone: "Asia/Dhaka"
	},
	{
		id: "makkah",
		nameEn: "Makkah",
		nameBn: "মক্কা মুকাররমা",
		country: "Saudi Arabia",
		lat: 21.4225,
		lng: 39.8262,
		timezone: "Asia/Riyadh"
	},
	{
		id: "madinah",
		nameEn: "Madinah",
		nameBn: "মদিনা মুনাওয়ারা",
		country: "Saudi Arabia",
		lat: 24.4672,
		lng: 39.6112,
		timezone: "Asia/Riyadh"
	},
	{
		id: "london",
		nameEn: "London",
		nameBn: "লন্ডন",
		country: "United Kingdom",
		lat: 51.5072,
		lng: -.1276,
		timezone: "Europe/London"
	},
	{
		id: "kolkata",
		nameEn: "Kolkata",
		nameBn: "কলকাতা",
		country: "India",
		lat: 22.5726,
		lng: 88.3639,
		timezone: "Asia/Kolkata"
	},
	{
		id: "kualalumpur",
		nameEn: "Kuala Lumpur",
		nameBn: "কুয়ালালামপুর",
		country: "Malaysia",
		lat: 3.139,
		lng: 101.6869,
		timezone: "Asia/Kuala_Lumpur"
	},
	{
		id: "nyc",
		nameEn: "New York",
		nameBn: "নিউ ইয়র্ক",
		country: "United States",
		lat: 40.7128,
		lng: -74.006,
		timezone: "America/New_York"
	}
];
var DEFAULT_SETTINGS = {
	theme: "light",
	language: "bn",
	location: DEFAULT_LOCATION_PRESETS[0],
	calcMethod: 1,
	asrSchool: 1,
	reciter: "ar.alafasy",
	arabicFontSize: 28,
	showWordByWord: false,
	showEnglishTranslation: true,
	azanNotifications: false,
	vibrationEnabled: true
};
var DEFAULT_PROGRESS = {
	lastSurah: 1,
	lastSurahName: "Al-Faatiha",
	lastAyah: 1,
	totalAyahsRead: 0,
	readSurahs: [],
	updatedAt: (/* @__PURE__ */ new Date()).toISOString()
};
var KEYS = {
	settings: "noor_settings_v1",
	bookmarks: "noor_bookmarks_v1",
	progress: "noor_quran_progress_v1",
	tasbihHistory: "noor_tasbih_history_v1",
	tasbihCustom: "noor_tasbih_custom_v1",
	tasbihLifetime: "noor_tasbih_lifetime_v1",
	tasbihCurrent: "noor_tasbih_current_v1",
	amalByDate: "noor_amal_by_date_v1"
};
function todayKey() {
	const d = /* @__PURE__ */ new Date();
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function loadJson(key, fallback) {
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return fallback;
		return JSON.parse(raw);
	} catch {
		return fallback;
	}
}
function saveJson(key, value) {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {}
}
var storage = {
	getSettings: () => ({
		...DEFAULT_SETTINGS,
		...loadJson(KEYS.settings, {})
	}),
	setSettings: (s) => saveJson(KEYS.settings, s),
	getBookmarks: () => loadJson(KEYS.bookmarks, []),
	setBookmarks: (b) => saveJson(KEYS.bookmarks, b),
	getProgress: () => ({
		...DEFAULT_PROGRESS,
		...loadJson(KEYS.progress, {})
	}),
	setProgress: (p) => saveJson(KEYS.progress, p),
	getTasbihHistory: () => loadJson(KEYS.tasbihHistory, []),
	setTasbihHistory: (h) => saveJson(KEYS.tasbihHistory, h),
	getTasbihCustom: () => loadJson(KEYS.tasbihCustom, []),
	setTasbihCustom: (c) => saveJson(KEYS.tasbihCustom, c),
	getTasbihLifetime: () => loadJson(KEYS.tasbihLifetime, 0),
	setTasbihLifetime: (n) => saveJson(KEYS.tasbihLifetime, n),
	getTasbihCurrent: () => loadJson(KEYS.tasbihCurrent, {
		presetId: "subhanallah",
		count: 0,
		target: 33
	}),
	setTasbihCurrent: (v) => saveJson(KEYS.tasbihCurrent, v),
	getAmalForDate: (date) => {
		return loadJson(KEYS.amalByDate, {})[date] || [];
	},
	setAmalForDate: (date, ids) => {
		const map = loadJson(KEYS.amalByDate, {});
		map[date] = ids;
		saveJson(KEYS.amalByDate, map);
	},
	exportAllBackup: () => {
		const payload = {
			app: "Noor-e-Wahi",
			version: 1,
			exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
			data: {
				settings: storage.getSettings(),
				bookmarks: storage.getBookmarks(),
				progress: storage.getProgress(),
				tasbihHistory: storage.getTasbihHistory(),
				tasbihCustom: storage.getTasbihCustom(),
				tasbihLifetime: storage.getTasbihLifetime(),
				tasbihCurrent: storage.getTasbihCurrent(),
				amalByDate: loadJson(KEYS.amalByDate, {})
			}
		};
		return JSON.stringify(payload, null, 2);
	},
	importBackup: (rawJson) => {
		try {
			const parsed = JSON.parse(rawJson);
			if (!parsed || parsed.app !== "Noor-e-Wahi" || !parsed.data) return {
				ok: false,
				message: "Invalid Noor-e-Wahi backup file format."
			};
			const d = parsed.data;
			if (d.settings) storage.setSettings({
				...DEFAULT_SETTINGS,
				...d.settings
			});
			if (Array.isArray(d.bookmarks)) storage.setBookmarks(d.bookmarks);
			if (d.progress) storage.setProgress({
				...DEFAULT_PROGRESS,
				...d.progress
			});
			if (Array.isArray(d.tasbihHistory)) storage.setTasbihHistory(d.tasbihHistory);
			if (Array.isArray(d.tasbihCustom)) storage.setTasbihCustom(d.tasbihCustom);
			if (typeof d.tasbihLifetime === "number") storage.setTasbihLifetime(d.tasbihLifetime);
			if (d.tasbihCurrent) storage.setTasbihCurrent(d.tasbihCurrent);
			if (d.amalByDate && typeof d.amalByDate === "object") saveJson(KEYS.amalByDate, d.amalByDate);
			return {
				ok: true,
				message: "Backup restored successfully."
			};
		} catch {
			return {
				ok: false,
				message: "Could not parse backup JSON file."
			};
		}
	}
};
var DB_NAME = "noor_e_wahi_offline";
var DB_VERSION = 1;
var STORE_NAME = "cache_entries";
function openOfflineDb() {
	return new Promise((resolve, reject) => {
		if (typeof indexedDB === "undefined") {
			reject(/* @__PURE__ */ new Error("IndexedDB unavailable"));
			return;
		}
		const req = indexedDB.open(DB_NAME, DB_VERSION);
		req.onupgradeneeded = () => {
			const db = req.result;
			if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: "key" });
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}
var offlineDb = {
	async put(key, category, label, data) {
		const db = await openOfflineDb();
		const serialized = JSON.stringify(data);
		const entry = {
			key,
			category,
			label,
			savedAt: (/* @__PURE__ */ new Date()).toISOString(),
			sizeBytes: serialized.length,
			data
		};
		return new Promise((resolve, reject) => {
			const tx = db.transaction(STORE_NAME, "readwrite");
			tx.objectStore(STORE_NAME).put(entry);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
		});
	},
	async get(key) {
		try {
			const db = await openOfflineDb();
			return new Promise((resolve) => {
				const req = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(key);
				req.onsuccess = () => resolve(req.result ? req.result.data : null);
				req.onerror = () => resolve(null);
			});
		} catch {
			return null;
		}
	},
	async listMeta() {
		try {
			const db = await openOfflineDb();
			return new Promise((resolve) => {
				const req = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).getAll();
				req.onsuccess = () => {
					resolve((req.result || []).map(({ key, category, label, savedAt, sizeBytes }) => ({
						key,
						category,
						label,
						savedAt,
						sizeBytes
					})));
				};
				req.onerror = () => resolve([]);
			});
		} catch {
			return [];
		}
	},
	async remove(key) {
		const db = await openOfflineDb();
		return new Promise((resolve, reject) => {
			const tx = db.transaction(STORE_NAME, "readwrite");
			tx.objectStore(STORE_NAME).delete(key);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
		});
	},
	async clearAll() {
		const db = await openOfflineDb();
		return new Promise((resolve, reject) => {
			const tx = db.transaction(STORE_NAME, "readwrite");
			tx.objectStore(STORE_NAME).clear();
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
		});
	}
};
// node_modules/@capacitor/core/dist/index.js
/*! Capacitor: https://capacitorjs.com/ - MIT License */
var ExceptionCode;
(function(ExceptionCode) {
	/**
	* API is not implemented.
	*
	* This usually means the API can't be used because it is not implemented for
	* the current platform.
	*/
	ExceptionCode["Unimplemented"] = "UNIMPLEMENTED";
	/**
	* API is not available.
	*
	* This means the API can't be used right now because:
	*   - it is currently missing a prerequisite, such as network connectivity
	*   - it requires a particular platform or browser version
	*/
	ExceptionCode["Unavailable"] = "UNAVAILABLE";
})(ExceptionCode || (ExceptionCode = {}));
var CapacitorException = class extends Error {
	constructor(message, code, data) {
		super(message);
		this.message = message;
		this.code = code;
		this.data = data;
	}
};
var getPlatformId = (win) => {
	var _a, _b;
	if (win === null || win === void 0 ? void 0 : win.androidBridge) return "android";
	else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) return "ios";
	else return "web";
};
var createCapacitor = (win) => {
	const capCustomPlatform = win.CapacitorCustomPlatform || null;
	const cap = win.Capacitor || {};
	const Plugins = cap.Plugins = cap.Plugins || {};
	const getPlatform = () => {
		return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
	};
	const isNativePlatform = () => getPlatform() !== "web";
	const isPluginAvailable = (pluginName) => {
		const plugin = registeredPlugins.get(pluginName);
		if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) return true;
		if (getPluginHeader(pluginName)) return true;
		return false;
	};
	const getPluginHeader = (pluginName) => {
		var _a;
		return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
	};
	const handleError = (err) => win.console.error(err);
	const registeredPlugins = /* @__PURE__ */ new Map();
	const registerPlugin = (pluginName, jsImplementations = {}) => {
		const registeredPlugin = registeredPlugins.get(pluginName);
		if (registeredPlugin) {
			console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
			return registeredPlugin.proxy;
		}
		const platform = getPlatform();
		const pluginHeader = getPluginHeader(pluginName);
		let jsImplementation;
		const loadPluginImplementation = async () => {
			if (!jsImplementation && platform in jsImplementations) jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
			else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
			return jsImplementation;
		};
		const createPluginMethod = (impl, prop) => {
			var _a, _b;
			if (pluginHeader) {
				const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
				if (methodHeader) {
					if (methodHeader.rtype === "promise") return (options) => cap.nativePromise(pluginName, prop.toString(), options);
					else return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
				} else if (impl) return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
			} else if (impl) return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
			else throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
		};
		const createPluginMethodWrapper = (prop) => {
			let remove;
			const wrapper = (...args) => {
				const p = loadPluginImplementation().then((impl) => {
					const fn = createPluginMethod(impl, prop);
					if (fn) {
						const p = fn(...args);
						remove = p === null || p === void 0 ? void 0 : p.remove;
						return p;
					} else throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
				});
				if (prop === "addListener") p.remove = async () => remove();
				return p;
			};
			wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
			Object.defineProperty(wrapper, "name", {
				value: prop,
				writable: false,
				configurable: false
			});
			return wrapper;
		};
		const addListener = createPluginMethodWrapper("addListener");
		const removeListener = createPluginMethodWrapper("removeListener");
		const addListenerNative = (eventName, callback) => {
			const call = addListener({ eventName }, callback);
			const remove = async () => {
				const callbackId = await call;
				removeListener({
					eventName,
					callbackId
				}, callback);
			};
			const p = new Promise((resolve) => call.then(() => resolve({ remove })));
			p.remove = async () => {
				console.warn(`Using addListener() without 'await' is deprecated.`);
				await remove();
			};
			return p;
		};
		const proxy = new Proxy({}, { get(_, prop) {
			switch (prop) {
				case "$$typeof": return;
				case "toJSON": return () => ({});
				case "addListener": return pluginHeader ? addListenerNative : addListener;
				case "removeListener": return removeListener;
				default: return createPluginMethodWrapper(prop);
			}
		} });
		Plugins[pluginName] = proxy;
		registeredPlugins.set(pluginName, {
			name: pluginName,
			proxy,
			platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
		});
		return proxy;
	};
	if (!cap.convertFileSrc) cap.convertFileSrc = (filePath) => filePath;
	cap.getPlatform = getPlatform;
	cap.handleError = handleError;
	cap.isNativePlatform = isNativePlatform;
	cap.isPluginAvailable = isPluginAvailable;
	cap.registerPlugin = registerPlugin;
	cap.Exception = CapacitorException;
	cap.DEBUG = !!cap.DEBUG;
	cap.isLoggingEnabled = !!cap.isLoggingEnabled;
	return cap;
};
var initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
var Capacitor = /*#__PURE__*/ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
var registerPlugin = Capacitor.registerPlugin;
/**
* Base class web plugins should extend.
*/
var WebPlugin = class {
	constructor() {
		this.listeners = {};
		this.retainedEventArguments = {};
		this.windowListeners = {};
	}
	addListener(eventName, listenerFunc) {
		let firstListener = false;
		if (!this.listeners[eventName]) {
			this.listeners[eventName] = [];
			firstListener = true;
		}
		this.listeners[eventName].push(listenerFunc);
		const windowListener = this.windowListeners[eventName];
		if (windowListener && !windowListener.registered) this.addWindowListener(windowListener);
		if (firstListener) this.sendRetainedArgumentsForEvent(eventName);
		const remove = async () => this.removeListener(eventName, listenerFunc);
		return Promise.resolve({ remove });
	}
	async removeAllListeners() {
		this.listeners = {};
		for (const listener in this.windowListeners) this.removeWindowListener(this.windowListeners[listener]);
		this.windowListeners = {};
	}
	notifyListeners(eventName, data, retainUntilConsumed) {
		const listeners = this.listeners[eventName];
		if (!listeners) {
			if (retainUntilConsumed) {
				let args = this.retainedEventArguments[eventName];
				if (!args) args = [];
				args.push(data);
				this.retainedEventArguments[eventName] = args;
			}
			return;
		}
		listeners.forEach((listener) => listener(data));
	}
	hasListeners(eventName) {
		var _a;
		return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
	}
	registerWindowListener(windowEventName, pluginEventName) {
		this.windowListeners[pluginEventName] = {
			registered: false,
			windowEventName,
			pluginEventName,
			handler: (event) => {
				this.notifyListeners(pluginEventName, event);
			}
		};
	}
	unimplemented(msg = "not implemented") {
		return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
	}
	unavailable(msg = "not available") {
		return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
	}
	async removeListener(eventName, listenerFunc) {
		const listeners = this.listeners[eventName];
		if (!listeners) return;
		const index = listeners.indexOf(listenerFunc);
		this.listeners[eventName].splice(index, 1);
		if (!this.listeners[eventName].length) this.removeWindowListener(this.windowListeners[eventName]);
	}
	addWindowListener(handle) {
		window.addEventListener(handle.windowEventName, handle.handler);
		handle.registered = true;
	}
	removeWindowListener(handle) {
		if (!handle) return;
		window.removeEventListener(handle.windowEventName, handle.handler);
		handle.registered = false;
	}
	sendRetainedArgumentsForEvent(eventName) {
		const args = this.retainedEventArguments[eventName];
		if (!args) return;
		delete this.retainedEventArguments[eventName];
		args.forEach((arg) => {
			this.notifyListeners(eventName, arg);
		});
	}
};
/******** END WEB VIEW PLUGIN ********/
/******** COOKIES PLUGIN ********/
/**
* Safely web encode a string value (inspired by js-cookie)
* @param str The string value to encode
*/
var encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
/**
* Safely web decode a string value (inspired by js-cookie)
* @param str The string value to decode
*/
var decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
var CapacitorCookiesPluginWeb = class extends WebPlugin {
	async getCookies() {
		const cookies = document.cookie;
		const cookieMap = {};
		cookies.split(";").forEach((cookie) => {
			if (cookie.length <= 0) return;
			let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
			key = decode(key).trim();
			value = decode(value).trim();
			cookieMap[key] = value;
		});
		return cookieMap;
	}
	async setCookie(options) {
		try {
			const encodedKey = encode(options.key);
			const encodedValue = encode(options.value);
			const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
			const path = (options.path || "/").replace("path=", "");
			const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
			document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async deleteCookie(options) {
		try {
			document.cookie = `${options.key}=; Max-Age=0`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearCookies() {
		try {
			const cookies = document.cookie.split(";") || [];
			for (const cookie of cookies) document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearAllCookies() {
		try {
			await this.clearCookies();
		} catch (error) {
			return Promise.reject(error);
		}
	}
};
registerPlugin("CapacitorCookies", { web: () => new CapacitorCookiesPluginWeb() });
/**
* Read in a Blob value and return it as a base64 string
* @param blob The blob value to convert to a base64 string
*/
var readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
	const reader = new FileReader();
	reader.onload = () => {
		const base64String = reader.result;
		resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
	};
	reader.onerror = (error) => reject(error);
	reader.readAsDataURL(blob);
});
/**
* Normalize an HttpHeaders map by lowercasing all of the values
* @param headers The HttpHeaders object to normalize
*/
var normalizeHttpHeaders = (headers = {}) => {
	const originalKeys = Object.keys(headers);
	return Object.keys(headers).map((k) => k.toLocaleLowerCase()).reduce((acc, key, index) => {
		acc[key] = headers[originalKeys[index]];
		return acc;
	}, {});
};
/**
* Builds a string of url parameters that
* @param params A map of url parameters
* @param shouldEncode true if you should encodeURIComponent() the values (true by default)
*/
var buildUrlParams = (params, shouldEncode = true) => {
	if (!params) return null;
	return Object.entries(params).reduce((accumulator, entry) => {
		const [key, value] = entry;
		let encodedValue;
		let item;
		if (Array.isArray(value)) {
			item = "";
			value.forEach((str) => {
				encodedValue = shouldEncode ? encodeURIComponent(str) : str;
				item += `${key}=${encodedValue}&`;
			});
			item.slice(0, -1);
		} else {
			encodedValue = shouldEncode ? encodeURIComponent(value) : value;
			item = `${key}=${encodedValue}`;
		}
		return `${accumulator}&${item}`;
	}, "").substr(1);
};
/**
* Build the RequestInit object based on the options passed into the initial request
* @param options The Http plugin options
* @param extra Any extra RequestInit values
*/
var buildRequestInit = (options, extra = {}) => {
	const output = Object.assign({
		method: options.method || "GET",
		headers: options.headers
	}, extra);
	const type = normalizeHttpHeaders(options.headers)["content-type"] || "";
	if (typeof options.data === "string") output.body = options.data;
	else if (type.includes("application/x-www-form-urlencoded")) {
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(options.data || {})) params.set(key, value);
		output.body = params.toString();
	} else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
		const form = new FormData();
		if (options.data instanceof FormData) options.data.forEach((value, key) => {
			form.append(key, value);
		});
		else for (const key of Object.keys(options.data)) form.append(key, options.data[key]);
		output.body = form;
		const headers = new Headers(output.headers);
		headers.delete("content-type");
		output.headers = headers;
	} else if (type.includes("application/json") || typeof options.data === "object") output.body = JSON.stringify(options.data);
	return output;
};
var CapacitorHttpPluginWeb = class extends WebPlugin {
	/**
	* Perform an Http request given a set of options
	* @param options Options to build the HTTP request
	*/
	async request(options) {
		const requestInit = buildRequestInit(options, options.webFetchExtra);
		const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
		const url = urlParams ? `${options.url}?${urlParams}` : options.url;
		const response = await fetch(url, requestInit);
		const contentType = response.headers.get("content-type") || "";
		let { responseType = "text" } = response.ok ? options : {};
		if (contentType.includes("application/json")) responseType = "json";
		let data;
		let blob;
		switch (responseType) {
			case "arraybuffer":
			case "blob":
				blob = await response.blob();
				data = await readBlobAsBase64(blob);
				break;
			case "json":
				data = await response.json();
				break;
			default: data = await response.text();
		}
		const headers = {};
		response.headers.forEach((value, key) => {
			headers[key] = value;
		});
		return {
			data,
			headers,
			status: response.status,
			url: response.url
		};
	}
	/**
	* Perform an Http GET request given a set of options
	* @param options Options to build the HTTP request
	*/
	async get(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
	}
	/**
	* Perform an Http POST request given a set of options
	* @param options Options to build the HTTP request
	*/
	async post(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
	}
	/**
	* Perform an Http PUT request given a set of options
	* @param options Options to build the HTTP request
	*/
	async put(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
	}
	/**
	* Perform an Http PATCH request given a set of options
	* @param options Options to build the HTTP request
	*/
	async patch(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
	}
	/**
	* Perform an Http DELETE request given a set of options
	* @param options Options to build the HTTP request
	*/
	async delete(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
	}
};
registerPlugin("CapacitorHttp", { web: () => new CapacitorHttpPluginWeb() });
// \0vite/preload-helper.js
var scriptRel = "modulepreload";
var assetsURL = function(dep) {
	return "/" + dep;
};
var seen = {};
var failedCssLinks = {};
var isCssPreloadUrl = function isCssPreloadUrl(url) {
	return url.pathname.endsWith(".css");
};
var preloadOnce = function preloadOnce(seen, href, preload) {
	if (href in seen) return seen[href];
	const promise = preload();
	if (!promise) {
		seen[href] = void 0;
		return;
	}
	const preloadPromise = promise.then(() => {
		seen[href] = void 0;
	}, (err) => {
		delete seen[href];
		throw err;
	});
	seen[href] = preloadPromise;
	return preloadPromise;
};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		let preloadedHrefs;
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises) {
			return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
				status: "fulfilled",
				value
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		function importMetaResolve(specifier) {
			if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
			return new URL(
				specifier,
				/** #__KEEP__ */
				import.meta.url
			);
		}
		promise = allSettled(deps.map((depString) => {
			depString = assetsURL(depString, importerUrl);
			const dep = importMetaResolve(depString);
			const isCss = isCssPreloadUrl(dep);
			return preloadOnce(seen, dep.href, () => {
				if (preloadedHrefs === void 0) {
					preloadedHrefs = {
						all: /* @__PURE__ */ new Set(),
						styles: /* @__PURE__ */ new Set()
					};
					const links = document.getElementsByTagName("link");
					for (let i = links.length - 1; i >= 0; i--) {
						const link = links[i];
						preloadedHrefs.all.add(link.href);
						if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
					}
				}
				const preloadedHrefSet = isCss ? preloadedHrefs.styles : preloadedHrefs.all;
				const failedCssLink = isCss ? failedCssLinks[dep.href] : void 0;
				if (!failedCssLink && preloadedHrefSet.has(dep.href)) return;
				const link = document.createElement("link");
				link.rel = isCss ? "stylesheet" : scriptRel;
				if (!isCss) link.as = "script";
				link.crossOrigin = "";
				link.href = dep.href;
				if (cspNonce) link.setAttribute("nonce", cspNonce);
				if (failedCssLink) delete failedCssLinks[dep.href];
				if (failedCssLink?.isConnected) failedCssLink.replaceWith(link);
				else document.head.appendChild(link);
				if (isCss) return new Promise((res, rej) => {
					const handleSettle = (e) => {
						link.removeEventListener("load", handleSettle);
						link.removeEventListener("error", handleSettle);
						if (e.type === "error") {
							failedCssLinks[dep.href] = link;
							rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`));
						} else res(e);
					};
					link.addEventListener("load", handleSettle);
					link.addEventListener("error", handleSettle);
				});
			});
		}).filter((p) => p !== void 0));
	}
	function handlePreloadError(err) {
		const e = new Event("vite:preloadError", { cancelable: true });
		e.payload = err;
		window.dispatchEvent(e);
		if (!e.defaultPrevented) throw err;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};
var __vitePreloadThunk = (factory, deps, importerUrl) => __vitePreload(factory, deps, importerUrl).then((thunk) => thunk?.());
// node_modules/@capacitor/app/dist/esm/index.js
var App$1 = registerPlugin("App", { web: () => __vitePreloadThunk(() => import("./web-CkvRjkNh.js").then((m) => () => new m.AppWeb()), []) });
// node_modules/@capacitor/network/dist/esm/index.js
var Network = registerPlugin("Network", { web: () => __vitePreloadThunk(() => import("./web-CKwtN-U3.js").then((m) => () => new m.NetworkWeb()), []) });
// node_modules/@capacitor/synapse/dist/synapse.mjs
function s(t) {
	t.CapacitorUtils.Synapse = new Proxy({}, { get(e, n) {
		return new Proxy({}, { get(w, o) {
			return (c, p, r) => {
				const i = t.Capacitor.Plugins[n];
				if (i === void 0) {
					r(/* @__PURE__ */ new Error(`Capacitor plugin ${n} not found`));
					return;
				}
				if (typeof i[o] != "function") {
					r(/* @__PURE__ */ new Error(`Method ${o} not found in Capacitor plugin ${n}`));
					return;
				}
				(async () => {
					try {
						p(await i[o](c));
					} catch (a) {
						r(a);
					}
				})();
			};
		} });
	} });
}
function u(t) {
	t.CapacitorUtils.Synapse = new Proxy({}, { get(e, n) {
		return t.cordova.plugins[n];
	} });
}
function f(t = !1) {
	typeof window > "u" || (window.CapacitorUtils = window.CapacitorUtils || {}, window.Capacitor !== void 0 && !t ? s(window) : window.cordova !== void 0 && u(window));
}
// node_modules/@capacitor/geolocation/dist/esm/index.js
var Geolocation = registerPlugin("Geolocation", { web: () => __vitePreloadThunk(() => import("./web-BJKi-4Zc.js").then((m) => () => new m.GeolocationWeb()), []) });
f();
// node_modules/@capacitor/local-notifications/dist/esm/definitions.js
/**
* Day of the week. Used for scheduling notifications on a particular weekday.
*/
var Weekday;
(function(Weekday) {
	Weekday[Weekday["Sunday"] = 1] = "Sunday";
	Weekday[Weekday["Monday"] = 2] = "Monday";
	Weekday[Weekday["Tuesday"] = 3] = "Tuesday";
	Weekday[Weekday["Wednesday"] = 4] = "Wednesday";
	Weekday[Weekday["Thursday"] = 5] = "Thursday";
	Weekday[Weekday["Friday"] = 6] = "Friday";
	Weekday[Weekday["Saturday"] = 7] = "Saturday";
})(Weekday || (Weekday = {}));
// node_modules/@capacitor/local-notifications/dist/esm/index.js
var LocalNotifications = registerPlugin("LocalNotifications", { web: () => __vitePreloadThunk(() => import("./web-CxAy_PiY.js").then((m) => () => new m.LocalNotificationsWeb()), []) });
// node_modules/@capacitor/haptics/dist/esm/definitions.js
var ImpactStyle;
(function(ImpactStyle) {
	/**
	* A collision between large, heavy user interface elements
	*
	* @since 1.0.0
	*/
	ImpactStyle["Heavy"] = "HEAVY";
	/**
	* A collision between moderately sized user interface elements
	*
	* @since 1.0.0
	*/
	ImpactStyle["Medium"] = "MEDIUM";
	/**
	* A collision between small, light user interface elements
	*
	* @since 1.0.0
	*/
	ImpactStyle["Light"] = "LIGHT";
})(ImpactStyle || (ImpactStyle = {}));
var NotificationType;
(function(NotificationType) {
	/**
	* A notification feedback type indicating that a task has completed successfully
	*
	* @since 1.0.0
	*/
	NotificationType["Success"] = "SUCCESS";
	/**
	* A notification feedback type indicating that a task has produced a warning
	*
	* @since 1.0.0
	*/
	NotificationType["Warning"] = "WARNING";
	/**
	* A notification feedback type indicating that a task has failed
	*
	* @since 1.0.0
	*/
	NotificationType["Error"] = "ERROR";
})(NotificationType || (NotificationType = {}));
// node_modules/@capacitor/haptics/dist/esm/index.js
var Haptics = registerPlugin("Haptics", { web: () => __vitePreloadThunk(() => import("./web-rlXw0-6F.js").then((m) => () => new m.HapticsWeb()), []) });
// node_modules/@capacitor/splash-screen/dist/esm/index.js
var SplashScreen = registerPlugin("SplashScreen", { web: () => __vitePreloadThunk(() => import("./web-RN7ni0Ug.js").then((m) => () => new m.SplashScreenWeb()), []) });
// node_modules/@capacitor/status-bar/dist/esm/definitions.js
var Style;
(function(Style) {
	/**
	* Light text for dark backgrounds.
	*
	* @since 1.0.0
	*/
	Style["Dark"] = "DARK";
	/**
	* Dark text for light backgrounds.
	*
	* @since 1.0.0
	*/
	Style["Light"] = "LIGHT";
	/**
	* The style is based on the device appearance.
	* If the device is using Dark mode, the statusbar text will be light.
	* If the device is using Light mode, the statusbar text will be dark.
	*
	* @since 1.0.0
	*/
	Style["Default"] = "DEFAULT";
})(Style || (Style = {}));
var Animation;
(function(Animation) {
	/**
	* No animation during show/hide.
	*
	* @since 1.0.0
	*/
	Animation["None"] = "NONE";
	/**
	* Slide animation during show/hide.
	* It doesn't work on iOS 15+.
	*
	* @deprecated Use Animation.Fade or Animation.None instead.
	*
	* @since 1.0.0
	*/
	Animation["Slide"] = "SLIDE";
	/**
	* Fade animation during show/hide.
	*
	* @since 1.0.0
	*/
	Animation["Fade"] = "FADE";
})(Animation || (Animation = {}));
// node_modules/@capacitor/status-bar/dist/esm/index.js
var StatusBar = registerPlugin("StatusBar");
// src/lib/prayerCalc.ts
var KAABA_LAT = 21.422487;
var KAABA_LNG = 39.826206;
var toRad = (d) => d * Math.PI / 180;
var toDeg = (r) => r * 180 / Math.PI;
/**
* Computes exact Great-Circle initial bearing from user coordinates to the Kaaba in Makkah.
*/
function calculateQiblaBearing(lat, lng) {
	const phiK = toRad(KAABA_LAT);
	const lambdaK = toRad(KAABA_LNG);
	const phi = toRad(lat);
	const lambda = toRad(lng);
	const y = Math.sin(lambdaK - lambda);
	const x = Math.cos(phi) * Math.tan(phiK) - Math.sin(phi) * Math.cos(lambdaK - lambda);
	return (toDeg(Math.atan2(y, x)) + 360) % 360;
}
/**
* Computes Great-Circle distance (km) to the Kaaba.
*/
function calculateDistanceToKaabaKm(lat, lng) {
	const R = 6371;
	const dLat = toRad(KAABA_LAT - lat);
	const dLng = toRad(KAABA_LNG - lng);
	const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat)) * Math.cos(toRad(KAABA_LAT)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
	return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
/**
* Parses "HH:MM" (ignoring optional "(BST)" suffixes) into minutes from midnight.
*/
function parseTimeToMinutes(timeStr) {
	const [h, m] = timeStr.trim().split(" ")[0].split(":").map(Number);
	if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
	return h * 60 + m;
}
function formatTime12h(timeStr) {
	const [h, m] = timeStr.trim().split(" ")[0].split(":").map(Number);
	if (!Number.isFinite(h) || !Number.isFinite(m)) return timeStr;
	const suffix = h >= 12 ? "PM" : "AM";
	return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${suffix}`;
}
var PRAYER_BN = {
	Fajr: "ফজর",
	Sunrise: "সূর্যোদয়",
	Dhuhr: "যোহর",
	Asr: "আসর",
	Maghrib: "মাগরিব",
	Isha: "ইশা"
};
function getNextPrayer(timings, now = /* @__PURE__ */ new Date()) {
	const currentSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
	for (const name of [
		"Fajr",
		"Dhuhr",
		"Asr",
		"Maghrib",
		"Isha"
	]) {
		const tSec = parseTimeToMinutes(timings[name]) * 60;
		if (tSec > currentSec) {
			const diff = tSec - currentSec;
			const hrs = Math.floor(diff / 3600);
			const mins = Math.floor(diff % 3600 / 60);
			const secs = diff % 60;
			return {
				name,
				nameBn: PRAYER_BN[name],
				time: timings[name],
				remainingLabel: `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`,
				secondsRemaining: diff
			};
		}
	}
	const fajrSec = parseTimeToMinutes(timings.Fajr) * 60;
	const diff = 86400 - currentSec + fajrSec;
	const hrs = Math.floor(diff / 3600);
	const mins = Math.floor(diff % 3600 / 60);
	const secs = diff % 60;
	return {
		name: "Fajr",
		nameBn: PRAYER_BN.Fajr,
		time: timings.Fajr,
		remainingLabel: `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`,
		secondsRemaining: diff
	};
}
/**
* Lightweight offline solar prayer time fallback (approximation using astronomical equations)
* so the user still sees helpful local estimates if the Aladhan API is temporarily unreachable.
*/
function estimateOfflinePrayerTimes(lat, lng, date = /* @__PURE__ */ new Date()) {
	const start = new Date(date.getFullYear(), 0, 0);
	const dayOfYear = Math.floor((date.getTime() - start.getTime()) / 864e5);
	const eqTime = -7.655 * Math.sin(toRad(360 / 365 * (dayOfYear - 81))) + 9.873 * Math.sin(toRad(2 * (360 / 365) * (dayOfYear - 81)));
	const decl = 23.45 * Math.sin(toRad(360 / 365 * (284 + dayOfYear)));
	const solarNoon = 12 + -date.getTimezoneOffset() / 60 - lng / 15 - eqTime / 60;
	const hourAngle = (angle) => {
		const cosH = (Math.sin(toRad(angle)) - Math.sin(toRad(lat)) * Math.sin(toRad(decl))) / (Math.cos(toRad(lat)) * Math.cos(toRad(decl)));
		if (cosH > 1) return 0;
		if (cosH < -1) return 12;
		return toDeg(Math.acos(cosH)) / 15;
	};
	const toHHMM = (hr) => {
		const norm = (hr % 24 + 24) % 24;
		const h = Math.floor(norm);
		const m = Math.round((norm - h) * 60);
		return `${String(h === 24 ? 0 : m === 60 ? (h + 1) % 24 : h).padStart(2, "0")}:${String(m === 60 ? 0 : m).padStart(2, "0")}`;
	};
	const sunriseH = solarNoon - hourAngle(-.833);
	const sunsetH = solarNoon + hourAngle(-.833);
	const fajrH = solarNoon - hourAngle(-18);
	const ishaH = solarNoon + hourAngle(-18);
	const asrH = solarNoon + hourAngle(toDeg(Math.atan(1 / (2 + Math.tan(toRad(Math.abs(lat - decl)))))));
	return {
		Fajr: toHHMM(fajrH),
		Sunrise: toHHMM(sunriseH),
		Dhuhr: toHHMM(solarNoon + .03),
		Asr: toHHMM(asrH),
		Maghrib: toHHMM(sunsetH),
		Isha: toHHMM(ishaH)
	};
}
var PRAYER_CALC_METHODS = [
	{
		id: 1,
		label: "University of Islamic Sciences, Karachi (Bangladesh Standard)"
	},
	{
		id: 3,
		label: "Muslim World League (MWL)"
	},
	{
		id: 4,
		label: "Umm al-Qura University, Makkah"
	},
	{
		id: 5,
		label: "Egyptian General Authority of Survey"
	},
	{
		id: 2,
		label: "Islamic Society of North America (ISNA)"
	},
	{
		id: 12,
		label: "Union Organization Islamic de France"
	}
];
var QURAN_RECITERS = [
	{
		id: "ar.alafasy",
		name: "Mishary Rashid Alafasy",
		nameBn: "মিশারি রশিদ আল-আফাসি"
	},
	{
		id: "ar.husary",
		name: "Mahmoud Khalil Al-Husary",
		nameBn: "মাহমুদ খলিল আল-হুসারি"
	},
	{
		id: "ar.abdurrahmaansudais",
		name: "Abdurrahman As-Sudais",
		nameBn: "আব্দুর রহমান আস-সুদাইস"
	},
	{
		id: "ar.abdulbasitmurattal",
		name: "Abdul Basit (Murattal)",
		nameBn: "আব্দুল বাসিত (মুরাত্তাল)"
	},
	{
		id: "ar.minshawi",
		name: "Muhammad Siddiq Al-Minshawi",
		nameBn: "মুহাম্মাদ সিদ্দিক আল-মিনশাবি"
	}
];
var PRAYER_NAMES_BN = PRAYER_BN;
// src/lib/native.ts
/**
* Tracks live internet connectivity across Android (Capacitor Network plugin)
* and standard web browsers.
*/
function useNetworkStatus() {
	const [connected, setConnected] = import_react.useState(typeof navigator !== "undefined" ? navigator.onLine : true);
	import_react.useEffect(() => {
		let cleanup;
		if (Capacitor.isNativePlatform()) {
			Network.getStatus().then((status) => setConnected(status.connected)).catch(() => {});
			const listenerPromise = Network.addListener("networkStatusChange", (status) => {
				setConnected(status.connected);
			});
			cleanup = () => {
				listenerPromise.then((h) => h.remove()).catch(() => {});
			};
		} else {
			const onOnline = () => setConnected(true);
			const onOffline = () => setConnected(false);
			window.addEventListener("online", onOnline);
			window.addEventListener("offline", onOffline);
			cleanup = () => {
				window.removeEventListener("online", onOnline);
				window.removeEventListener("offline", onOffline);
			};
		}
		return () => {
			cleanup?.();
		};
	}, []);
	return connected;
}
/**
* Synchronizes Android status bar colors & icon contrast with Light/Dark theme.
*/
async function syncStatusBar(theme) {
	if (!Capacitor.isNativePlatform()) return;
	try {
		await StatusBar.setOverlaysWebView({ overlay: false });
		if (theme === "dark") {
			await StatusBar.setStyle({ style: Style.Dark });
			await StatusBar.setBackgroundColor({ color: "#0B1220" });
		} else {
			await StatusBar.setStyle({ style: Style.Dark });
			await StatusBar.setBackgroundColor({ color: "#1B3B6F" });
		}
	} catch {}
}
async function hideSplashScreenSafely() {
	if (!Capacitor.isNativePlatform()) return;
	try {
		await SplashScreen.hide();
	} catch {}
}
/**
* Registers Android hardware back-button handler and app foreground/background lifecycle.
*/
function registerAndroidLifecycle(options) {
	if (!Capacitor.isNativePlatform()) return () => {};
	const backPromise = App$1.addListener("backButton", ({ canGoBack }) => {
		if (!options.onBackButton()) {
			if (canGoBack) window.history.back();
			else App$1.exitApp();
		}
	});
	const statePromise = App$1.addListener("appStateChange", ({ isActive }) => {
		if (isActive) options.onResume?.();
		else options.onPause?.();
	});
	return () => {
		backPromise.then((h) => h.remove()).catch(() => {});
		statePromise.then((h) => h.remove()).catch(() => {});
	};
}
/**
* Requests location permission only on explicit user action (GPS button).
*/
async function requestCurrentCoordinates() {
	if (Capacitor.isNativePlatform()) {
		const perm = await Geolocation.checkPermissions();
		if (perm.location !== "granted" && perm.coarseLocation !== "granted") {
			const requested = await Geolocation.requestPermissions();
			if (requested.location !== "granted" && requested.coarseLocation !== "granted") throw new Error("Location permission denied.");
		}
		const pos = await Geolocation.getCurrentPosition({
			enableHighAccuracy: true,
			timeout: 12e3
		});
		return {
			lat: pos.coords.latitude,
			lng: pos.coords.longitude
		};
	}
	return new Promise((resolve, reject) => {
		if (!navigator.geolocation) {
			reject(/* @__PURE__ */ new Error("Geolocation unavailable"));
			return;
		}
		navigator.geolocation.getCurrentPosition((pos) => resolve({
			lat: pos.coords.latitude,
			lng: pos.coords.longitude
		}), (err) => reject(err), {
			enableHighAccuracy: true,
			timeout: 12e3
		});
	});
}
/**
* Requests notification permission only when user enables Azan reminders.
*/
async function enablePrayerNotificationPermission() {
	if (Capacitor.isNativePlatform()) {
		if ((await LocalNotifications.checkPermissions()).display === "granted") return true;
		return (await LocalNotifications.requestPermissions()).display === "granted";
	}
	if (!("Notification" in window)) return false;
	return await Notification.requestPermission() === "granted";
}
var PRAYER_NOTIF_IDS = [
	{
		key: "Fajr",
		id: 101,
		labelBn: "ফজরের নামাজের সময় হয়েছে",
		labelEn: "Time for Fajr Prayer"
	},
	{
		key: "Dhuhr",
		id: 102,
		labelBn: "যোহরের নামাজের সময় হয়েছে",
		labelEn: "Time for Dhuhr Prayer"
	},
	{
		key: "Asr",
		id: 103,
		labelBn: "আসরের নামাজের সময় হয়েছে",
		labelEn: "Time for Asr Prayer"
	},
	{
		key: "Maghrib",
		id: 104,
		labelBn: "মাগরিবের নামাজের সময় হয়েছে",
		labelEn: "Time for Maghrib Prayer"
	},
	{
		key: "Isha",
		id: 105,
		labelBn: "ইশার নামাজের সময় হয়েছে",
		labelEn: "Time for Isha Prayer"
	}
];
async function scheduleDailyPrayerNotifications(timings, isBn, cityName) {
	if (!Capacitor.isNativePlatform()) return true;
	try {
		await cancelPrayerNotifications();
		const now = /* @__PURE__ */ new Date();
		const notifications = PRAYER_NOTIF_IDS.map((p) => {
			const timeVal = timings[p.key];
			const mins = timeVal ? parseTimeToMinutes(timeVal) : 0;
			const fireDate = new Date(now);
			fireDate.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
			if (fireDate.getTime() <= now.getTime()) fireDate.setDate(fireDate.getDate() + 1);
			return {
				id: p.id,
				title: `Noor-e-Wahi · ${isBn ? p.labelBn : p.labelEn}`,
				body: isBn ? `${cityName} — আসসালাতু খাইরুম মিনান নাউম / নামাজে শরিক হোন।` : `${cityName} — It is time to offer your obligatory Salah.`,
				schedule: {
					at: fireDate,
					repeats: true,
					every: "day"
				}
			};
		});
		await LocalNotifications.schedule({ notifications });
		return true;
	} catch {
		return false;
	}
}
async function cancelPrayerNotifications() {
	if (!Capacitor.isNativePlatform()) return;
	try {
		await LocalNotifications.cancel({ notifications: PRAYER_NOTIF_IDS.map((p) => ({ id: p.id })) });
	} catch {}
}
/**
* Tactile haptic feedback for Digital Tasbih taps (Capacitor Haptics on Android,
* navigator.vibrate fallback on mobile browsers).
*/
async function triggerTasbihHaptic(isTargetHit, enabled) {
	if (!enabled) return;
	if (Capacitor.isNativePlatform()) try {
		await Haptics.impact({ style: isTargetHit ? ImpactStyle.Heavy : ImpactStyle.Light });
		return;
	} catch {}
	if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(isTargetHit ? [
		40,
		60,
		80
	] : 25);
}
// src/data/duas.ts
var DUA_CATEGORIES = [
	{
		id: "all",
		labelBn: "সকল দোয়া",
		labelEn: "All Duas"
	},
	{
		id: "morning-evening",
		labelBn: "সকাল-সন্ধ্যার যিকির",
		labelEn: "Morning & Evening"
	},
	{
		id: "after-salah",
		labelBn: "নামাজের পর যিকির",
		labelEn: "After Salah"
	},
	{
		id: "sleep-wake",
		labelBn: "ঘুম ও জাগ্রত",
		labelEn: "Sleep & Wake"
	},
	{
		id: "eating",
		labelBn: "খাওয়া ও পান",
		labelEn: "Eating & Drinking"
	},
	{
		id: "travel",
		labelBn: "সফরের দোয়া",
		labelEn: "Travel"
	},
	{
		id: "istighfar",
		labelBn: "ইস্তিগফার",
		labelEn: "Istighfar"
	},
	{
		id: "darood",
		labelBn: "দরূদ শরীফ",
		labelEn: "Darood Sharif"
	},
	{
		id: "ramadan",
		labelBn: "রমজান বিশেষ",
		labelEn: "Ramadan"
	},
	{
		id: "friday",
		labelBn: "জুমার আমল",
		labelEn: "Friday Amal"
	},
	{
		id: "masnun",
		labelBn: "দৈনন্দিন মাসনুন",
		labelEn: "Daily Masnun"
	}
];
var AUTHENTIC_DUAS = [
	{
		id: "ayatul-kursi",
		category: "after-salah",
		titleBn: "আয়াতুল কুরসী",
		titleEn: "Ayatul Kursi (Verse of the Throne)",
		arabic: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
		pronunciationBn: "আল্লাহু লা ইলাহা ইল্লা হুওয়াল হাইয়্যুল কাইয়্যূম। লা তাখুযুহু সিনাতুওঁ ওয়ালা নাউম। লাহু মা ফিস-সামাওয়াতি ওয়ামা ফিল আরদ...",
		meaningBn: "আল্লাহ—তিনি ছাড়া কোনো সত্য উপাস্য নেই; তিনি চিরঞ্জীব, সর্বধারক। তাঁকে তন্দ্রা বা নিদ্রা স্পর্শ করে না। আসমান ও জমিনে যা কিছু আছে সবই তাঁর...",
		meaningEn: "Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep...",
		source: "Al-Quran, Surah al-Baqarah (2:255) · Sahih Muslim · Sunan an-Nasa'i al-Kubra",
		virtueQuestionAnswerBn: "সহীহ হাদিসে বর্ণিত আছে, যে ব্যক্তি প্রত্যেক ফরজ নামাজের পর আয়াতুল কুরসী পাঠ করে, মৃত্যু ছাড়া তার ও জান্নাতের মাঝে কোনো বাধা থাকে না। এছাড়া ঘুমানোর পূর্বে পাঠ করলে সকাল পর্যন্ত আল্লাহর পক্ষ থেকে একজন রক্ষক নিযুক্ত থাকে (সহীহ বুখারী)।",
		virtueEn: "Reciting it after every obligatory prayer is cited in authentic reports as removing any barrier between the believer and Paradise except death; reciting before sleep grants Allah’s protection until morning.",
		whenAndHowBn: "প্রতিটি ফরজ নামাজের পর ১ বার, সকাল-সন্ধ্যা ১ বার এবং ঘুমানোর পূর্বে ১ বার পাঠ করুন।",
		whenAndHowEn: "Recite once after each obligatory Salah, in morning/evening Azkar, and before sleeping.",
		recommendedCount: 1
	},
	{
		id: "sayyidul-istighfar",
		category: "istighfar",
		titleBn: "সায়্যিদুল ইস্তিগফার (শ্রেষ্ঠ ক্ষমা প্রার্থনা)",
		titleEn: "Sayyidul Istighfar (Chief Prayer for Forgiveness)",
		arabic: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
		pronunciationBn: "আল্লাহুম্মা আনতা রাব্বী লা ইলাহা ইল্লা আনতা, খালাকতানী ওয়া আনা আবদুকা, ওয়া আনা আলা আহদিকা ওয়া ওয়াদিকা মাস্তাতা’তু, আঊযু বিকা মিন শাররি মা সানা’তু, আবূউ লাকা বি নি’মাতিকা আলাইয়্যা, ওয়া আবূউ বিযাম্বী, ফাগফিরলী ফাইন্নাহু লা ইয়াগফিরুয যুনূবা ইল্লা আনতা।",
		meaningBn: "হে আল্লাহ! আপনি আমার রব, আপনি ছাড়া কোনো সত্য উপাস্য নেই। আপনি আমাকে সৃষ্টি করেছেন এবং আমি আপনার বান্দা। আমি আমার সাধ্যমতো আপনার অঙ্গীকার ও প্রতিশ্রুতির ওপর রয়েছি। আমার কৃতকর্মের অনিষ্ট থেকে আপনার আশ্রয় চাই...",
		meaningEn: "O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant... forgive me, for none forgives sins except You.",
		source: "Sahih al-Bukhari (Book of Invocations)",
		virtueQuestionAnswerBn: "সহীহ বুখারীতে বর্ণিত আছে, যে ব্যক্তি দৃঢ় বিশ্বাস সহকারে দিনে এই দোয়া পাঠ করবে এবং সন্ধ্যার আগেই মারা যাবে, সে জান্নাতিদের অন্তর্ভুক্ত হবে। আর যে রাতে দৃঢ় বিশ্বাসে পাঠ করবে এবং সকালের আগে মারা যাবে, সেও জান্নাতি হবে (আল্লাহর ইচ্ছায়)।",
		virtueEn: "Reported in Sahih al-Bukhari: whoever recites it with firm conviction during the day and passes before evening, or at night before morning, enters Paradise by Allah’s mercy.",
		whenAndHowBn: "সকালে ফজরের পর ও সন্ধ্যায় মাগরিবের পর অর্থ বুঝে ও দৃঢ় ইয়াকীনের সাথে ১ বার পাঠ করুন।",
		whenAndHowEn: "Recite once every morning and evening with reflection and sincerity.",
		recommendedCount: 1
	},
	{
		id: "morning-evening-protection",
		category: "morning-evening",
		titleBn: "সকল অনিষ্ট থেকে নিরাপত্তার দোয়া",
		titleEn: "Morning & Evening Protection Dua",
		arabic: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
		pronunciationBn: "বিসমিল্লাহিল্লাযী লা ইয়াদুররু মাআসমিহী শাইউন ফিল আরদি ওয়ালা ফিস-সামায়ি ওয়া হুওয়াস সামীউল আলীম।",
		meaningBn: "আল্লাহর নামে (শুরু করছি), যাঁর নামের সাথে আসমান ও জমিনের কোনো কিছুই ক্ষতি করতে পারে না। তিনি সর্বশ্রোতা, সর্বজ্ঞ।",
		meaningEn: "In the name of Allah with whose name nothing can cause harm on earth nor in the heavens, and He is the All-Hearing, the All-Knowing.",
		source: "Sunan Abu Dawood · Jami' at-Tirmidhi (Sahih)",
		virtueQuestionAnswerBn: "সহীহ হাদিসে বর্ণিত আছে, যে ব্যক্তি সকাল ও সন্ধ্যায় এই দোয়া তিনবার পাঠ করবে, কোনো কিছুই (আল্লাহর হুকুম ছাড়া) তার ক্ষতি করতে পারবে না। এটি তাকদীরের ওপর ভরসা করে নিরাপত্তার দোয়া।",
		virtueEn: "Authentic reports state that reciting this three times every morning and evening seeks Allah’s protection so nothing harms the believer by His permission.",
		whenAndHowBn: "সকালে ৩ বার এবং সন্ধ্যায় ৩ বার পাঠ করুন।",
		whenAndHowEn: "Recite 3 times in the morning and 3 times in the evening.",
		recommendedCount: 3
	},
	{
		id: "tasbih-fatimi",
		category: "after-salah",
		titleBn: "তাসবীহে ফাতেমী (নামাজের পর ও ঘুমের আগে)",
		titleEn: "After-Salah & Bedtime Tasbih",
		arabic: "سُبْحَانَ اللَّهِ (٣٣) • الْحَمْدُ لِلَّهِ (٣٣) • اللَّهُ أَكْبَرُ (٣٤)",
		pronunciationBn: "সুবহানাল্লাহ (৩৩ বার), আলহামদুলিল্লাহ (৩৩ বার), আল্লাহু আকবার (৩৪ বার)।",
		meaningBn: "আল্লাহ পবিত্র, সকল প্রশংসা আল্লাহর, আল্লাহ সর্বশ্রেষ্ঠ।",
		meaningEn: "Glory be to Allah (33), All praise is due to Allah (33), Allah is the Greatest (34).",
		source: "Sahih al-Bukhari & Sahih Muslim",
		virtueQuestionAnswerBn: "সহীহ মুসলিমে বর্ণিত আছে, যে ব্যক্তি প্রত্যেক নামাজের পর ৩৩ বার সুবহানাল্লাহ, ৩৩ বার আলহামদুলিল্লাহ, ৩৩ বার আল্লাহু আকবার এবং শেষে ১ বার লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু... পড়ে ১০০ পূর্ণ করবে, তার গুনাহ সমুদ্রের ফেনার সমান হলেও ক্ষমা করে দেওয়া হবে (সগীরা গুনাহ)।",
		virtueEn: "Reported in Sahih Muslim that completing these praises after every obligatory Salah brings forgiveness of minor sins by Allah’s grace.",
		whenAndHowBn: "প্রতিটি ফরজ নামাজের সালাম ফেরানোর পর এবং রাতে ঘুমানোর পূর্বে পড়ুন।",
		whenAndHowEn: "Recite after every obligatory prayer and before sleep.",
		recommendedCount: 33
	},
	{
		id: "darood-ibrahim",
		category: "darood",
		titleBn: "দরূদে ইবরাহীম",
		titleEn: "Darood Ibrahim",
		arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
		pronunciationBn: "আল্লাহুম্মা সাল্লি আলা মুহাম্মাদিঁউ ওয়া আলা আলি মুহাম্মাদ কামা সাল্লাইতা আলা ইবরাহীমা ওয়া আলা আলি ইবরাহীম ইন্নাকা হামীদুম মাজীদ...",
		meaningBn: "হে আল্লাহ! মুহাম্মাদ ﷺ ও তাঁর বংশধরের ওপর রহমত বর্ষণ করুন যেমন আপনি ইবরাহীম (আ.) ও তাঁর বংশধরের ওপর রহমত বর্ষণ করেছিলেন...",
		meaningEn: "O Allah, send prayers upon Muhammad and the family of Muhammad, just as You sent prayers upon Ibrahim and the family of Ibrahim...",
		source: "Sahih al-Bukhari & Sahih Muslim",
		virtueQuestionAnswerBn: "রাসূলুল্লাহ ﷺ বলেছেন: \"যে ব্যক্তি আমার ওপর একবার দরূদ পাঠ করে, আল্লাহ তার ওপর দশটি রহমত বর্ষণ করেন।\" (সহীহ মুসলিম)। বিশেষ করে জুমার দিনে বেশি করে দরূদ পাঠ করা অত্যন্ত ফজিলতপূর্ণ।",
		virtueEn: "The Prophet ﷺ said: “Whoever sends blessings upon me once, Allah will send blessings upon him tenfold.” (Sahih Muslim).",
		whenAndHowBn: "নামাজের শেষ বৈঠকে, দোয়ার শুরু ও শেষে এবং বিশেষ করে শুক্রবারে অধিক পরিমাণে পড়ুন।",
		whenAndHowEn: "Recite in the final sitting of Salah, during Duas, and abundantly on Fridays."
	},
	{
		id: "sleep-dua",
		category: "sleep-wake",
		titleBn: "ঘুমানোর পূর্বের দোয়া",
		titleEn: "Before Going to Sleep",
		arabic: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
		pronunciationBn: "বিসমিকাল্লাহুম্মা আমূতু ওয়া আহইয়া।",
		meaningBn: "হে আল্লাহ! আপনার নামেই আমি মৃত্যুবরণ করি (ঘুমাই) এবং আপনার নামেই জীবিত হই (জাগ্রত হই)।",
		meaningEn: "In Your name, O Allah, I die (sleep) and I live (wake).",
		source: "Sahih al-Bukhari (Book of Invocations)",
		virtueQuestionAnswerBn: "ঘুমকে কুরআনে ক্ষুদ্র মৃত্যুর সাথে তুলনা করা হয়েছে। এই দোয়ার মাধ্যমে বান্দা তার জীবন ও মৃত্যুকে সম্পূর্ণ আল্লাহর ওপর সোপর্দ করে সুন্নাহ অনুসরণ করে।",
		virtueEn: "Follows the prophetic Sunnah of entrusting one’s rest and awakening entirely to Allah.",
		whenAndHowBn: "অজু করে ডান কাতে শুয়ে এই দোয়া পড়ুন এবং তিন কুল পড়ে শরীরে ফুঁ দিন।",
		whenAndHowEn: "Recite while lying on the right side before sleeping."
	},
	{
		id: "wake-dua",
		category: "sleep-wake",
		titleBn: "ঘুম থেকে জেগে ওঠার দোয়া",
		titleEn: "Upon Waking Up",
		arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
		pronunciationBn: "আলহামদুলিল্লাহিল্লাযী আহইয়ানা বা’দা মা আমাতানা ওয়া ইলাইহিন নুশূর।",
		meaningBn: "সমস্ত প্রশংসা আল্লাহর, যিনি আমাদের মৃত্যু (ঘুম) দেওয়ার পর আবার জীবিত করেছেন এবং তাঁর দিকেই প্রত্যাবর্তন।",
		meaningEn: "All praise is for Allah who gave us life after having taken it from us, and unto Him is the resurrection.",
		source: "Sahih al-Bukhari",
		virtueQuestionAnswerBn: "নতুন দিনের শুরুতে আল্লাহর শুকরিয়া আদায় এবং পুনরুত্থানের স্মরণে হৃদয়কে জাগ্রত রাখার প্রমাণিত সুন্নাহ।",
		virtueEn: "Begins the day with gratitude to Allah and remembrance of the resurrection.",
		whenAndHowBn: "চোখ খোলার পরপরই বসে মুখমণ্ডল মুছে পাঠ করুন।",
		whenAndHowEn: "Recite immediately upon waking up."
	},
	{
		id: "eating-before",
		category: "eating",
		titleBn: "খাবার শুরু ও শেষের দোয়া",
		titleEn: "Before & After Eating",
		arabic: "بِسْمِ اللَّهِ • الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ",
		pronunciationBn: "শুরুতে: বিসমিল্লাহ। ভুলে গেলে: বিসমিল্লাহি আওয়ালাহু ওয়া আখিরাহু।",
		meaningBn: "আল্লাহর নামে শুরু করছি। খাবার শেষে আল্লাহর প্রশংসা ও কৃতজ্ঞতা।",
		meaningEn: "Begin with Bismillah. After eating, praise Allah who fed and provided drink.",
		source: "Sahih al-Bukhari · Sunan Abu Dawood · Jami' at-Tirmidhi",
		virtueQuestionAnswerBn: "সহীহ হাদিস অনুসারে, আল্লাহর নাম নিয়ে খাবার শুরু করলে বরকত আসে এবং শয়তান সেই খাবারে অংশ নিতে পারে না। শেষে প্রশংসা করলে আল্লাহ বান্দার প্রতি সন্তুষ্ট হন।",
		virtueEn: "Mentioning Allah’s name prevents Satan from sharing in the meal, and praising Him afterward earns Allah’s pleasure.",
		whenAndHowBn: "ডান হাতে খাওয়া শুরু করার আগে বিসমিল্লাহ বলুন।",
		whenAndHowEn: "Say Bismillah before eating with the right hand."
	},
	{
		id: "travel-dua",
		category: "travel",
		titleBn: "সফরের দোয়া",
		titleEn: "Dua for Traveling",
		arabic: "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ",
		pronunciationBn: "সুবহানাল্লাযী সাখখারা লানা হাযা ওয়ামা কুন্না লাহু মুকরিনীন ওয়া ইন্না ইলা রাব্বিনা লামুনকালিবূন।",
		meaningBn: "পবিত্র মহান তিনি, যিনি এ বাহনকে আমাদের অধীন করে দিয়েছেন; নতুবা আমরা একে বশ করতে সক্ষম হতাম না। আর আমরা অবশ্যই আমাদের রবের দিকে প্রত্যাবর্তনকারী।",
		meaningEn: "Glory to Him who has subjected this to us, and we could never have done it by ourselves. Surely to our Lord we shall return.",
		source: "Al-Quran, Surah az-Zukhruf (43:13–14) · Sahih Muslim",
		virtueQuestionAnswerBn: "যানবাহনে আরোহণের সময় আল্লাহর ক্ষমতা ও নিরাপত্তা প্রার্থনা করা রাসূলুল্লাহ ﷺ-এর নিয়মিত সুন্নাহ।",
		virtueEn: "A Quranic praise taught by the Prophet ﷺ when mounting a vehicle or beginning a journey.",
		whenAndHowBn: "যানবাহনে বসে তিনবার আল্লাহু আকবার বলে এ দোয়া পাঠ করুন।",
		whenAndHowEn: "Say Allahu Akbar three times upon boarding and recite this verse."
	},
	{
		id: "ramadan-laylatul-qadr",
		category: "ramadan",
		titleBn: "লাইলাতুল কদরের দোয়া",
		titleEn: "Dua for Laylat al-Qadr",
		arabic: "اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي",
		pronunciationBn: "আল্লাহুম্মা ইন্নাকা আফুউয়্যুন তুহিব্বুল আফওয়া ফা’ফু আন্নী।",
		meaningBn: "হে আল্লাহ! নিশ্চয়ই আপনি ক্ষমাশীল, ক্ষমা করতে ভালোবাসেন; অতএব আমাকে ক্ষমা করে দিন।",
		meaningEn: "O Allah, You are Pardoning and You love to pardon, so pardon me.",
		source: "Jami' at-Tirmidhi · Sunan Ibn Majah (Sahih)",
		virtueQuestionAnswerBn: "উম্মুল মুমিনীন হযরত আয়েশা (রা.) নবীজী ﷺ-কে জিজ্ঞেস করেছিলেন, লাইলাতুল কদর পেলে কী দোয়া পড়বেন? তখন তিনি ﷺ এই সংক্ষিপ্ত ও অমূল্য ক্ষমা প্রার্থনার দোয়াটি শিখিয়ে দেন।",
		virtueEn: "The exact supplication taught by the Prophet ﷺ to Aisha (RA) for seeking Allah’s pardon during Laylat al-Qadr.",
		whenAndHowBn: "রমজানের শেষ দশ রাতের বিজোড় রাতগুলোতে বিশেষভাবে বেশি বেশি পড়ুন।",
		whenAndHowEn: "Recite abundantly during the odd nights of the last ten nights of Ramadan."
	},
	{
		id: "friday-salawat",
		category: "friday",
		titleBn: "জুমার দিনের বিশেষ আমল ও দরূদ",
		titleEn: "Friday Recommended Amal",
		arabic: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
		pronunciationBn: "আল্লাহুম্মা সাল্লি ওয়া সাল্লিম আলা নাবিয়্যিনা মুহাম্মাদ।",
		meaningBn: "হে আল্লাহ! আমাদের নবী মুহাম্মাদ ﷺ-এর ওপর রহমত ও শান্তি বর্ষণ করুন।",
		meaningEn: "O Allah, send peace and blessings upon our Prophet Muhammad.",
		source: "Sunan Abu Dawood · Sahih al-Bukhari (Friday Hour)",
		virtueQuestionAnswerBn: "জুমার দিনে একটি বিশেষ মুহূর্ত রয়েছে, যে সময়ে কোনো মুসলিম বান্দা আল্লাহর নিকট কল্যাণ চাইলে তিনি তা কবুল করেন (সহীহ বুখারী ও মুসলিম)। এছাড়া সূরা কাহফ পাঠ ও অধিক দরূদ পাঠ উত্তম সুন্নাহ।",
		virtueEn: "Fridays contain a blessed hour in which righteous supplications are answered, alongside Surah al-Kahf recitation and abundant Salawat.",
		whenAndHowBn: "বৃহস্পতিবার সূর্যাস্তের পর থেকে শুক্রবার সূর্যাস্ত পর্যন্ত বেশি করে দরূদ পড়ুন ও সূরা কাহফ তিলাওয়াত করুন।",
		whenAndHowEn: "From Thursday Maghrib until Friday Maghrib, recite Salawat and Surah al-Kahf."
	},
	{
		id: "rabbana-atina",
		category: "masnun",
		titleBn: "দুনিয়া ও আখিরাতের কল্যাণের দোয়া",
		titleEn: "Rabbana Atina (Good in Both Worlds)",
		arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
		pronunciationBn: "রাব্বানা আতিনা ফিদ্দুনইয়া হাসানাহ ওয়া ফিল আখিরাতি হাসানাহ ওয়া কিনা আযাবান্নার।",
		meaningBn: "হে আমাদের রব! আমাদেরকে দুনিয়াতে কল্যাণ দান করুন এবং আখিরাতেও কল্যাণ দান করুন, আর আমাদেরকে জাহান্নামের আজাব থেকে রক্ষা করুন।",
		meaningEn: "Our Lord, grant us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.",
		source: "Al-Quran, Surah al-Baqarah (2:201) · Sahih al-Bukhari",
		virtueQuestionAnswerBn: "হযরত আনাস (রা.) বলেন, নবীজী ﷺ সবচেয়ে বেশি এই দোয়াটি পাঠ করতেন। এতে দুনিয়া ও আখিরাতের সকল বৈধ কল্যাণ একত্রিত রয়েছে।",
		virtueEn: "Anas (RA) narrated that this was the most frequent supplication of the Prophet ﷺ.",
		whenAndHowBn: "যে কোনো দোয়া, সিজদা (নফল) ও নামাজের শেষে পড়তে পারেন।",
		whenAndHowEn: "Suitable at the end of every prayer and personal supplication."
	}
];
var DEFAULT_TASBIH_PRESETS = [
	{
		id: "subhanallah",
		arabic: "سُبْحَانَ اللَّهِ",
		transliterationBn: "সুবহানাল্লাহ",
		transliterationEn: "SubhanAllah",
		meaningBn: "আল্লাহ পবিত্র ও সকল ত্রুটিমুক্ত",
		meaningEn: "Glory be to Allah",
		defaultTarget: 33,
		source: "Sahih al-Bukhari & Muslim"
	},
	{
		id: "alhamdulillah",
		arabic: "الْحَمْدُ لِلَّهِ",
		transliterationBn: "আলহামদুলিল্লাহ",
		transliterationEn: "Alhamdulillah",
		meaningBn: "সমস্ত প্রশংসা আল্লাহর জন্য",
		meaningEn: "All praise is due to Allah",
		defaultTarget: 33,
		source: "Sahih Muslim"
	},
	{
		id: "allahuakbar",
		arabic: "اللَّهُ أَكْبَرُ",
		transliterationBn: "আল্লাহু আকবার",
		transliterationEn: "Allahu Akbar",
		meaningBn: "আল্লাহ সর্বশ্রেষ্ঠ",
		meaningEn: "Allah is the Greatest",
		defaultTarget: 34,
		source: "Sahih al-Bukhari & Muslim"
	},
	{
		id: "astaghfirullah",
		arabic: "أَسْتَغْفِرُ اللَّهَ",
		transliterationBn: "আস্তাগফিরুল্লাহ",
		transliterationEn: "Astaghfirullah",
		meaningBn: "আমি আল্লাহর নিকট ক্ষমা প্রার্থনা করছি",
		meaningEn: "I seek forgiveness from Allah",
		defaultTarget: 100,
		source: "Sahih Muslim (Prophetic Sunnah)"
	},
	{
		id: "lailahaillallah",
		arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ",
		transliterationBn: "লা ইলাহা ইল্লাল্লাহ",
		transliterationEn: "La ilaha illallah",
		meaningBn: "আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই",
		meaningEn: "There is no deity worthy of worship except Allah",
		defaultTarget: 100,
		source: "Jami' at-Tirmidhi (Best Dhikr)"
	},
	{
		id: "darood",
		arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ",
		transliterationBn: "আল্লাহুম্মা সাল্লি আলা মুহাম্মাদ",
		transliterationEn: "Allahumma Salli Ala Muhammad",
		meaningBn: "হে আল্লাহ, মুহাম্মাদ ﷺ-এর ওপর রহমত বর্ষণ করুন",
		meaningEn: "O Allah, send blessings upon Muhammad ﷺ",
		defaultTarget: 100,
		source: "Sahih Muslim"
	}
];
var DAILY_AMAL_TASKS = [
	{
		id: "fajr-prayer",
		titleBn: "ফজরের নামাজ সময়মতো আদায়",
		titleEn: "Pray Fajr on time",
		timeWindowBn: "ভোর",
		timeWindowEn: "Dawn"
	},
	{
		id: "morning-azkar",
		titleBn: "সকালের মাসনুন যিকির ও দোয়া",
		titleEn: "Morning Azkar & Duas",
		timeWindowBn: "ফজরের পর",
		timeWindowEn: "After Fajr"
	},
	{
		id: "quran-tilawat",
		titleBn: "কুরআন তিলাওয়াত ও অর্থ পড়া",
		titleEn: "Read Quran with meaning",
		timeWindowBn: "যেকোনো সময়",
		timeWindowEn: "Anytime"
	},
	{
		id: "five-salah",
		titleBn: "পাঁচ ওয়াক্ত ফরজ নামাজ সম্পন্ন",
		titleEn: "Complete 5 daily Salah",
		timeWindowBn: "দিনব্যাপী",
		timeWindowEn: "All day"
	},
	{
		id: "evening-azkar",
		titleBn: "সন্ধ্যার যিকির ও ইস্তিগফার",
		titleEn: "Evening Azkar & Istighfar",
		timeWindowBn: "আসর/মাগরিব",
		timeWindowEn: "Evening"
	},
	{
		id: "daily-tasbih",
		titleBn: "তাসবীহে ফাতেমী / ১০০ তাসবিহ",
		titleEn: "Complete 100 daily Tasbih",
		timeWindowBn: "দিনব্যাপী",
		timeWindowEn: "All day"
	},
	{
		id: "sadaqah-kindness",
		titleBn: "সদকা বা কোনো ভালো কাজ / উত্তম আচরণ",
		titleEn: "Charity or an act of kindness",
		timeWindowBn: "দিনব্যাপী",
		timeWindowEn: "All day"
	},
	{
		id: "sleep-sunnah",
		titleBn: "ঘুমানোর পূর্বে সূরা মুলক ও মাসনুন দোয়া",
		titleEn: "Surah al-Mulk & sleep Dua",
		timeWindowBn: "রাতে",
		timeWindowEn: "Night"
	}
];
// src/data/surahMeta.ts
/**
* Strictly verified background notes, Fazilat (with authentic sources), and Asbab al-Nuzul
* only where reliably established. Never fabricates virtues or revelation stories.
*/
var VERIFIED_SURAH_NOTES = {
	1: {
		bnName: "আল-ফাতিহা",
		introBn: "কুরআনুল কারীমের প্রথম সূরা এবং মক্কায় অবতীর্ণ। এটি সমগ্র কুরআনের সারসংক্ষেপ—তাওহীদ, প্রশংসা, আখিরাত, ইবাদত এবং সরল পথের দোয়া এতে একত্রিত হয়েছে।",
		introEn: "The opening Surah of the Holy Quran, revealed in Makkah. It summarizes praise of Allah, Tawhid, the Day of Judgment, worship, and seeking the straight path.",
		fazilatBn: "প্রতিটি নামাজের রাকাতে সূরা ফাতিহা পাঠ করা আবশ্যক। রাসূলুল্লাহ ﷺ বলেছেন, \"যে ব্যক্তি সূরা ফাতিহা পাঠ করে না তার নামাজ হয় না।\" এটিকে \"উম্মুল কুরআন\" ও \"আস-সাবউল মাসানী\" বলা হয়েছে।",
		fazilatSource: "Sahih al-Bukhari & Sahih Muslim (Book of Prayer)",
		asbabAlNuzulBn: "ইসলামের প্রাথমিক যুগে নামাজ ফরজ হওয়ার সঙ্গে সম্পৃক্তভাবে মক্কায় অবতীর্ণ। নির্দিষ্ট একক ঘটনা নয়, বরং এটি মৌলিক দোয়া ও তাওহীদের সূরা হিসেবে অবতীর্ণ হয়।"
	},
	2: {
		bnName: "আল-বাকারা",
		introBn: "কুরআনের দীর্ঘতম সূরা এবং মদিনায় অবতীর্ণ। এতে ঈমানদার, কাফির ও মুনাফিকদের বৈশিষ্ট্য, বনী ইসরাঈলের ইতিহাস, নামাজ, রোজা, হজ, যাকাত ও পারিবারিক-অর্থনৈতিক বিধান বর্ণিত হয়েছে।",
		introEn: "The longest Surah of the Quran, revealed in Madinah. It covers faith, guidance, rulings on Salah, fasting, Hajj, Zakat, family law, and financial ethics.",
		fazilatBn: "এই সূরায় রয়েছে কুরআনের সর্বশ্রেষ্ঠ আয়াত \"আয়াতুল কুরসী\" (২:২৫৫) এবং সূরার শেষ দুই আয়াত (২:২৮৫–২৮৬), যা রাতে পাঠকারীর জন্য যথেষ্ট হয় বলে সহীহ হাদিসে বর্ণিত আছে।",
		fazilatSource: "Sahih al-Bukhari & Sahih Muslim",
		asbabAlNuzulBn: "মদিনায় হিজরতের পর বিভিন্ন সময়ে আলাদা আলাদা আয়াত নাজিল হয়—যেমন কিবলা পরিবর্তন, রোজার বিধান ও সুদ নিষিদ্ধের প্রেক্ষাপট।"
	},
	18: {
		bnName: "আল-কাহফ",
		introBn: "মক্কায় অবতীর্ণ সূরা; এতে আসহাবে কাহফ, দুই বাগানের মালিক, হযরত মূসা (আ.) ও খিজির (আ.) এবং যুলকারনাইনের শিক্ষণীয় ঘটনা বর্ণিত হয়েছে।",
		introEn: "A Makkan Surah containing four timeless narratives: the People of the Cave, the owner of two gardens, Musa & Khidr, and Dhul-Qarnayn.",
		fazilatBn: "সহীহ হাদিসে এসেছে, যে ব্যক্তি সূরা কাহফের প্রথম দশটি আয়াত মুখস্থ রাখবে, সে দাজ্জালের ফিতনা থেকে নিরাপদ থাকবে। জুমার দিনে পাঠের ফজিলতও প্রামাণ্য হাদিসে বর্ণিত।",
		fazilatSource: "Sahih Muslim (Virtues of Surah al-Kahf) · al-Hakim",
		asbabAlNuzulBn: "কুরাইশ নেতারা রাসূলুল্লাহ ﷺ-এর নবুওয়াত পরীক্ষা করতে আহলে কিতাবের পরামর্শে গুহাবাসী যুবক, যুলকারনাইন ও রূহ সম্পর্কে প্রশ্ন করলে এ সূরা অবতীর্ণ হয় বলে সীরাত ও তাফসীরে বর্ণিত।"
	},
	36: {
		bnName: "ইয়াসীন",
		introBn: "মক্কায় অবতীর্ণ; এতে তাওহীদ, রিসালাত, পরকালীন পুনরুত্থান এবং আল্লাহর সৃষ্টির নিদর্শনসমূহ হৃদয়গ্রাহী ভাষায় উপস্থাপন করা হয়েছে।",
		introEn: "A Makkan Surah emphasizing Tawhid, Prophethood, signs of creation, and the certainty of Resurrection.",
		fazilatBn: "সূরা ইয়াসীনের ফজিলত সম্পর্কে প্রচলিত কিছু বর্ণনা দুর্বল বা মতভেদপূর্ণ; তাই নির্ভরযোগ্য সূত্র যাচাই না করে অতিরঞ্জিত ফজিলত বিশ্বাস করা উচিত নয়। পুরো কুরআন তিলাওয়াতই প্রতি হরফে নেকির কারণ।",
		fazilatSource: "Note: Verify individual narrations · Tirmidhi discussions",
		asbabAlNuzulBn: "নির্দিষ্ট একক ঘটনার চেয়ে বরং পুনরুত্থান ও রাসূলুল্লাহ ﷺ-এর রিসালাত অস্বীকারকারী মক্কাবাসীদের জবাবে অবতীর্ণ।"
	},
	55: {
		bnName: "আর-রাহমান",
		introBn: "পরম করুণাময় আল্লাহর অসংখ্য নিয়ামত, সৃষ্টিজগতের ভারসাম্য ও আখিরাতের প্রতিদান বারবার স্মরণ করিয়ে দেওয়া হয়েছে।",
		introEn: "Highlights the countless blessings of Ar-Rahman, cosmic balance, and the realities of the Hereafter.",
		fazilatBn: "এ সূরায় আল্লাহর অনুগ্রহ স্মরণ করিয়ে ৩১ বার \"ফাবি আইয়্যি আ-লা-ই রাব্বিকুমা তুকাজ্জিবান\" প্রশ্ন করা হয়েছে, যা কৃতজ্ঞতা ও তাওহীদ জাগ্রত করে।",
		fazilatSource: "Tirmidhi (check narration grading)",
		asbabAlNuzulBn: "মক্কায় (মতান্তরে মদিনায়) অবতীর্ণ; নির্দিষ্ট কোনো একক ঘটনায় নয় বরং আল্লাহর দয়া ও কুদরত বর্ণনায় নাজিল।"
	},
	67: {
		bnName: "আল-মুলক",
		introBn: "মক্কায় অবতীর্ণ সূরা; মহাবিশ্বের মালিকানা, জীবন ও মৃত্যুর উদ্দেশ্য এবং সৃষ্টির নিখুঁত বিন্যাস সম্পর্কে গভীর চিন্তা জাগায়।",
		introEn: "A Makkan Surah reflecting on Allah’s absolute sovereignty, the purpose of life and death, and the perfection of creation.",
		fazilatBn: "হাদিসে বর্ণিত আছে, কুরআনে ৩০ আয়াতের একটি সূরা রয়েছে যা তার পাঠকারীর জন্য সুপারিশ করতে থাকে যতক্ষণ না তাকে ক্ষমা করা হয়—তা হলো সূরা তাবারাকাল্লাযী (আল-মুলক)।",
		fazilatSource: "Sunan Abu Dawood, Jami' at-Tirmidhi (Hasan)",
		asbabAlNuzulBn: "নির্দিষ্ট একক ঘটনার বদলে আল্লাহর সার্বভৌমত্ব ও আখিরাতের প্রতি আহ্বান জানাতে মক্কায় অবতীর্ণ।"
	},
	93: {
		bnName: "আদ-দুহা",
		introBn: "মক্কায় অবতীর্ণ সূরা; নবীজী ﷺ-কে সান্ত্বনা এবং আল্লাহ তাআলার অসীম অনুগ্রহের আশ্বাস দেওয়া হয়েছে।",
		introEn: "Revealed in Makkah to comfort the Prophet ﷺ and remind believers of Allah’s enduring care.",
		fazilatBn: "হতাশা ও কঠিন সময়ে আল্লাহর প্রতি আস্থা এবং এতিম ও সাহায্যপ্রার্থীর প্রতি দয়ার শিক্ষা দেয়।",
		fazilatSource: "Sahih al-Bukhari (Book of Tafsir)",
		asbabAlNuzulBn: "সহীহ বুখারীতে বর্ণিত, কিছুদিন ওহী বন্ধ থাকার পর এক মুশরিক নারী ব্যঙ্গ করে বললে আল্লাহ সূরা আদ-দুহা নাজিল করে সান্ত্বনা দান করেন।"
	},
	94: {
		bnName: "আশ-শারহ (আল-ইনশিরাহ)",
		introBn: "কষ্টের সাথেই স্বস্তি রয়েছে—এই চিরন্তন আশ্বাসবাণী ও রাসূলুল্লাহ ﷺ-এর মর্যাদা বর্ণনাকারী সূরা।",
		introEn: "A soothing Makkan Surah affirming that truly with hardship comes ease.",
		fazilatBn: "মানসিক প্রশান্তি ও কঠিন পরিস্থিতিতে ধৈর্য ধারণের জন্য কুরআনের অনন্য শিক্ষা ও স্মারক।",
		fazilatSource: "Quranic Text (94:5–6)",
		asbabAlNuzulBn: "মক্কার দাওয়াতি কষ্ট ও সূরা আদ-দুহার ধারাবাহিকতায় নবীজী ﷺ-কে উৎসাহ দিতে অবতীর্ণ।"
	},
	103: {
		bnName: "আল-আসর",
		introBn: "মাত্র তিন আয়াতে মানবজাতির সাফল্যের চারটি মূলনীতি—ঈমান, নেক আমল, সত্যের উপদেশ ও ধৈর্যের উপদেশ।",
		introEn: "In three concise verses, outlines the four foundations of human success: faith, righteous deeds, truth, and patience.",
		fazilatBn: "ইমাম শাফেয়ী (রহ.) বলেছেন, মানুষ যদি কেবল এই একটি সূরা নিয়ে গভীরভাবে চিন্তা করত, তবে তা তাদের হেদায়াতের জন্য যথেষ্ট হতো।",
		fazilatSource: "Scholarly reflection (Imam ash-Shafi'i)",
		asbabAlNuzulBn: "কোনো একক নির্দিষ্ট ঘটনা সহীহ সনদে প্রমাণিত নয়; সময়ের মূল্য ও ঈমানের গুরুত্ব জানাতে মক্কায় অবতীর্ণ।"
	},
	108: {
		bnName: "আল-কাওসার",
		introBn: "কুরআনের সবচেয়ে সংক্ষিপ্ত সূরা—আল্লাহ প্রদত্ত অফুরন্ত কল্যাণের ঘোষণা এবং নামাজ ও কুরবানির নির্দেশ।",
		introEn: "The shortest Surah of the Quran, promising abundant good (Al-Kawthar) and commanding prayer and sacrifice.",
		fazilatBn: "রাসূলুল্লাহ ﷺ-কে \"হাওজে কাওসার\" ও অসীম কল্যাণের সুসংবাদ প্রদানকারী সূরা।",
		fazilatSource: "Sahih Muslim (Book of Prayer)",
		asbabAlNuzulBn: "পুত্রসন্তান ইন্তেকালের পর মক্কার কাফিররা নবীজী ﷺ-কে নির্বংশ বললে আল্লাহ এই সূরা নাজিল করেন।"
	},
	112: {
		bnName: "আল-ইখলাস",
		introBn: "তাওহীদ বা আল্লাহর একত্ববাদের বিশুদ্ধতম ঘোষণা; এতে আল্লাহর কোনো সমকক্ষ বা সন্তান না থাকার স্পষ্ট বিবরণ রয়েছে।",
		introEn: "The purest declaration of Islamic monotheism (Tawhid), affirming Allah’s uniqueness and eternity.",
		fazilatBn: "সহীহ বুখারী ও মুসলিমে বর্ণিত আছে যে, সূরা আল-ইখলাস পাঠের সওয়াব কুরআনের এক-তৃতীয়াংশের সমতুল্য।",
		fazilatSource: "Sahih al-Bukhari & Sahih Muslim",
		asbabAlNuzulBn: "মক্কার মুশরিকরা \"তোমার রবের বংশপরিচয় বলো\" বলে প্রশ্ন করলে তাফসীর ও হাদিসে এই সূরা অবতীর্ণ হওয়ার কথা উল্লেখ আছে।"
	},
	113: {
		bnName: "আল-ফালাক",
		introBn: "সৃষ্টির অনিষ্ট, অন্ধকারের ক্ষতি, জাদু ও হিংসুকের হিংসা থেকে আল্লাহর নিকট আশ্রয় চাওয়ার সূরা (মুআওয়িযাতাইন)।",
		introEn: "One of the two Surahs of refuge, seeking Allah’s protection from created harm, darkness, and envy.",
		fazilatBn: "সকাল-সন্ধ্যা, ফরজ নামাজের পর এবং ঘুমের পূর্বে সূরা ফালাক ও সূরা নাস পাঠ করা প্রমাণিত সুন্নাহ।",
		fazilatSource: "Sahih al-Bukhari, Sahih Muslim & Abu Dawood",
		asbabAlNuzulBn: "আল্লাহর নিকট সর্বপ্রকার অনিষ্ট থেকে আশ্রয় প্রার্থনার শিক্ষা দিতে অবতীর্ণ।"
	},
	114: {
		bnName: "আন-নাস",
		introBn: "কুরআনের শেষ সূরা; মানব ও জিন শয়তানের কুমন্ত্রণা (ওয়াসওয়াসা) থেকে সকল মানুষের রব আল্লাহর আশ্রয় চাওয়ার দোয়া।",
		introEn: "The final Surah of the Quran, seeking Allah’s protection from the whisperings of evil among jinn and mankind.",
		fazilatBn: "সূরা আল-ইখলাস, আল-ফালাক ও আন-নাস একত্রে সকাল-সন্ধ্যা তিনবার এবং প্রত্যেক ফরজ নামাজের পর একবার পাঠ করা সুন্নাহ।",
		fazilatSource: "Sunan Abu Dawood, Jami' at-Tirmidhi",
		asbabAlNuzulBn: "সূরা ফালাকের সঙ্গেই অনিষ্ট ও কুমন্ত্রণা থেকে আশ্রয় প্রার্থনার সূরা হিসেবে অবতীর্ণ।"
	}
};
var BENGALI_SURAH_NAMES = {
	1: "আল-ফাতিহা",
	2: "আল-বাকারা",
	3: "আলে ইমরান",
	4: "আন-নিসা",
	5: "আল-মায়েদা",
	6: "আল-আনআম",
	7: "আল-আরাফ",
	8: "আল-আনফাল",
	9: "আত-তাওবা",
	10: "ইউনুস",
	11: "হূদ",
	12: "ইউসুফ",
	13: "আর-রাদ",
	14: "ইবরাহীম",
	15: "আল-হিজর",
	16: "আন-নাহল",
	17: "বনী ইসরাঈল",
	18: "আল-কাহফ",
	19: "মারইয়াম",
	20: "ত্বাহা",
	21: "আল-আম্বিয়া",
	22: "আল-হাজ্জ",
	23: "আল-মুমিনূন",
	24: "আন-নূর",
	25: "আল-ফুরকান",
	26: "আশ-শুআরা",
	27: "আন-নামল",
	28: "আল-কাসাস",
	29: "আল-আনকাবুত",
	30: "আর-রূম",
	31: "লুকমান",
	32: "আস-সাজদা",
	33: "আল-আহযাব",
	34: "সাবা",
	35: "ফাতির",
	36: "ইয়াসীন",
	37: "আস-সাফফাত",
	38: "সোয়াদ",
	39: "আয-যুমার",
	40: "গাফির",
	41: "হামীম সাজদা",
	42: "আশ-শূরা",
	43: "আয-যুখরুফ",
	44: "আদ-দুখান",
	45: "আল-জাসিয়া",
	46: "আল-আহকাফ",
	47: "মুহাম্মাদ",
	48: "আল-ফাতহ",
	49: "আল-হুজুরাত",
	50: "কাফ",
	51: "আয-যারিয়াত",
	52: "আত-তূর",
	53: "আন-নাজম",
	54: "আল-কামার",
	55: "আর-রাহমান",
	56: "আল-ওয়াকিয়া",
	57: "আল-হাদীদ",
	58: "আল-মুজাদালা",
	59: "আল-হাশর",
	60: "আল-মুমতাহিনা",
	61: "আস-সাফ",
	62: "আল-জুমুআ",
	63: "আল-মুনাফিকূন",
	64: "আত-তাগাবুন",
	65: "আত-তালাক",
	66: "আত-তাহরীম",
	67: "আল-মুলক",
	68: "আল-কলম",
	69: "আল-হাক্কাহ",
	70: "আল-মাআরিজ",
	71: "নূহ",
	72: "আল-জিন",
	73: "আল-মুযযাম্মিল",
	74: "আল-মুদ্দাসসির",
	75: "আল-কিয়ামা",
	76: "আদ-দাহর",
	77: "আল-মুরসালাত",
	78: "আন-নাবা",
	79: "আন-নাযিয়াত",
	80: "আবাসা",
	81: "আত-তাকভীর",
	82: "আল-ইনফিতার",
	83: "আল-মুতাফফিফীন",
	84: "আল-ইনশিকাক",
	85: "আল-বুরূজ",
	86: "আত-তারিক",
	87: "আল-আলা",
	88: "আল-গাশিয়া",
	89: "আল-ফাজর",
	90: "আল-বালাদ",
	91: "আশ-শামস",
	92: "আল-লাইল",
	93: "আদ-দুহা",
	94: "আশ-শারহ",
	95: "আত-তীন",
	96: "আল-আলাক",
	97: "আল-কদর",
	98: "আল-বাইয়িনা",
	99: "আয-যিলযাল",
	100: "আল-আদিয়াত",
	101: "আল-কারিয়া",
	102: "আত-তাকাসুর",
	103: "আল-আসর",
	104: "আল-হুমাযা",
	105: "আল-ফীল",
	106: "কুরাইশ",
	107: "আল-মাঊন",
	108: "আল-কাওসার",
	109: "আল-কাফিরূন",
	110: "আন-নাসর",
	111: "আল-লাহাব",
	112: "আল-ইখলাস",
	113: "আল-ফালাক",
	114: "আন-নাস"
};
// src/lib/api.ts
/**
* Default HTTPS backend URL used only when running as a native Android APK/AAB.
* Keeping AI & upstream proxy requests on the HTTPS server ensures GEMINI_API_KEY
* is NEVER bundled inside the Android application binary.
*
* Override during build time with VITE_API_BASE_URL in your build environment.
*/
var DEFAULT_NATIVE_API_ORIGIN = "https://ais-pre-ipmyuljjwjn3qonvbdpgb4-734564158428.asia-southeast1.run.app";
function getApiBaseUrl() {
	if (Capacitor.isNativePlatform()) return DEFAULT_NATIVE_API_ORIGIN;
	return "";
}
function apiUrl(path) {
	const normalized = path.startsWith("/") ? path : `/${path}`;
	return `${getApiBaseUrl()}${normalized}`;
}
// node_modules/react/cjs/react-jsx-runtime.production.js
/**
* @license React
* react-jsx-runtime.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_jsx_runtime_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	function jsxProd(type, config, maybeKey) {
		var key = null;
		void 0 !== maybeKey && (key = "" + maybeKey);
		void 0 !== config.key && (key = "" + config.key);
		if ("key" in config) {
			maybeKey = {};
			for (var propName in config) "key" !== propName && (maybeKey[propName] = config[propName]);
		} else maybeKey = config;
		config = maybeKey.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== config ? config : null,
			props: maybeKey
		};
	}
	exports.Fragment = Symbol.for("react.fragment");
	exports.jsx = jsxProd;
	exports.jsxs = jsxProd;
}));
// src/components/DashboardModule.tsx
var import_jsx_runtime = (/* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_react_jsx_runtime_production();
})))();
function DashboardModule({ settings, bookmarks, progress, tasbihTodayCount, amalCompletedCount, onNavigate }) {
	const isBn = settings.language === "bn";
	const [timings, setTimings] = import_react.useState(() => estimateOfflinePrayerTimes(settings.location.lat, settings.location.lng));
	const [hijriLabel, setHijriLabel] = import_react.useState("");
	const [now, setNow] = import_react.useState(/* @__PURE__ */ new Date());
	import_react.useEffect(() => {
		const id = setInterval(() => setNow(/* @__PURE__ */ new Date()), 1e3);
		return () => clearInterval(id);
	}, []);
	import_react.useEffect(() => {
		let active = true;
		fetch(apiUrl(`/api/prayer/timings?lat=${settings.location.lat}&lng=${settings.location.lng}&method=${settings.calcMethod}&school=${settings.asrSchool}`)).then((r) => r.ok ? r.json() : null).then((json) => {
			if (active && json?.timings) {
				setTimings({
					Fajr: json.timings.Fajr,
					Sunrise: json.timings.Sunrise,
					Dhuhr: json.timings.Dhuhr,
					Asr: json.timings.Asr,
					Maghrib: json.timings.Maghrib,
					Isha: json.timings.Isha
				});
				if (json.date?.hijri) setHijriLabel(`${json.date.hijri.day} ${json.date.hijri.month.en} ${json.date.hijri.year} AH`);
			}
		}).catch(() => {});
		return () => {
			active = false;
		};
	}, [
		settings.location,
		settings.calcMethod,
		settings.asrSchool
	]);
	const nextPrayer = getNextPrayer(timings, now);
	const dailyDua = AUTHENTIC_DUAS[(/* @__PURE__ */ new Date()).getDate() % AUTHENTIC_DUAS.length];
	const today = todayKey();
	const lifetimeTasbih = storage.getTasbihLifetime();
	const quickActions = [
		{
			tab: "quran",
			titleBn: "আল-কুরআন",
			titleEn: "Holy Quran",
			descBn: "১১৪ সূরা, তাফসীর ও অডিও",
			descEn: "114 Surahs, Tafsir & audio",
			icon: BookOpen,
			accent: "text-[#1B3B6F] dark:text-blue-400"
		},
		{
			tab: "hadith",
			titleBn: "হাদিস শরীফ",
			titleEn: "Kutub al-Sittah",
			descBn: "৬টি প্রসিদ্ধ হাদিস গ্রন্থ",
			descEn: "6 authentic collections",
			icon: ScrollText,
			accent: "text-[#926B07] dark:text-[#D4A843]"
		},
		{
			tab: "prayer",
			titleBn: "নামাজ ও কিবলা",
			titleEn: "Prayer & Qibla",
			descBn: "সময়সূচী ও কম্পাস",
			descEn: "Timetable & compass",
			icon: Compass,
			accent: "text-[#9F1D2C] dark:text-[#E05A68]"
		},
		{
			tab: "masail",
			titleBn: "মাসায়েল",
			titleEn: "Masail & Fiqh",
			descBn: "১৩ বিষয়ে ফিকহী সমাধান",
			descEn: "13 Fiqh categories",
			icon: Scale,
			accent: "text-[#1B3B6F] dark:text-blue-400"
		},
		{
			tab: "library",
			titleBn: "জ্ঞানভাণ্ডার",
			titleEn: "Knowledge",
			descBn: "নবী, সাহাবী ও ইতিহাস",
			descEn: "Prophets, Sahaba & history",
			icon: Library,
			accent: "text-[#926B07] dark:text-[#D4A843]"
		},
		{
			tab: "ghazals",
			titleBn: "গজল ও নাশিদ",
			titleEn: "Ghazals",
			descBn: "কলরব, কাশমে ইয়ার ও আন্তর্জাতিক",
			descEn: "Authorized streaming links",
			icon: Music2,
			accent: "text-[#9F1D2C] dark:text-[#E05A68]"
		}
	];
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "relative overflow-hidden rounded-3xl border border-[#B8860B]/30 bg-[#102447] text-white",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("img", {
						src: "/src/assets/images/noor_hero_sanctuary_1798038925845.jpg",
						alt: "Noor-e-Wahi illuminated Islamic courtyard",
						referrerPolicy: "no-referrer",
						className: "absolute inset-0 w-full h-full object-cover opacity-50"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-[#0C1C38]/95 via-[#102447]/80 to-[#0C1C38]/65" }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "relative p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "lg:col-span-7 space-y-4",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "text-xs font-medium text-[#F2D68A]",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? settings.location.nameBn : settings.location.nameEn }),
										hijriLabel && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "mx-2",
											"aria-hidden": "true",
											children: "·"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: hijriLabel })] }),
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "mx-2",
											"aria-hidden": "true",
											children: "·"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "font-mono-num",
											children: today
										})
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "font-arabic text-2xl sm:text-3xl text-[#F2D68A]/95 text-left",
									dir: "rtl",
									children: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("h1", {
									className: "text-3xl sm:text-4xl lg:text-5xl font-display font-semibold tracking-tight leading-tight",
									children: [isBn ? "নূর-এ-ওহী" : "Noor-e-Wahi", /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "block mt-1 text-xl sm:text-2xl font-bengali font-medium text-blue-100",
										children: isBn ? "কুরআন, হাদিস, ইবাদত ও প্রামাণ্য ইসলামী জ্ঞানের আলোকবর্তিকা" : "Authentic Quran, Hadith, Prayer & Islamic Knowledge Platform"
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-center gap-3 pt-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										onClick: () => onNavigate("quran", { surah: progress.lastSurah || 1 }),
										className: "inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C99726] hover:bg-[#B8860B] text-[#0B1220] text-sm font-semibold transition-colors whitespace-nowrap",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(BookOpen, { className: "w-4 h-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "কুরআন পাঠ চালিয়ে যান" : "Continue Quran" })]
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										onClick: () => onNavigate("search"),
										className: "inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-medium transition-colors whitespace-nowrap",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "w-4 h-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "সর্বজনীন অনুসন্ধান" : "Universal Search" })]
									})]
								})
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "lg:col-span-5 lg:text-right space-y-2 border-t lg:border-t-0 lg:border-l border-white/15 pt-5 lg:pt-0 lg:pl-8",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-xs font-medium text-[#F2D68A]",
									children: isBn ? "পরবর্তী নামাজের সময়" : "Next Prayer"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-2xl sm:text-3xl font-bengali-serif font-semibold",
									children: isBn ? nextPrayer.nameBn : nextPrayer.name
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-sm text-blue-100 font-mono-num",
									children: formatTime12h(nextPrayer.time)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-4xl font-mono-num font-bold text-white tracking-tight pt-1",
									children: nextPrayer.remainingLabel
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									onClick: () => onNavigate("prayer"),
									className: "mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#F2D68A] hover:underline",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "পূর্ণ সময়সূচী ও কিবলা" : "Full timetable & Qibla" }), /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, { className: "w-3.5 h-3.5" })]
								})
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("section", {
				className: "grid grid-cols-3 sm:grid-cols-6 gap-2.5",
				children: [
					"Fajr",
					"Sunrise",
					"Dhuhr",
					"Asr",
					"Maghrib",
					"Isha"
				].map((pKey) => {
					const isNext = nextPrayer.name === pKey;
					return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						onClick: () => onNavigate("prayer"),
						className: `p-3.5 rounded-xl border text-center transition-colors ${isNext ? "border-[#9F1D2C]/50 bg-[#FDF2F4] dark:bg-[#2B1318]" : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/50"}`,
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: `text-xs font-medium font-bengali ${isNext ? "text-[#9F1D2C] dark:text-[#E05A68]" : "text-slate-500 dark:text-slate-400"}`,
							children: isBn ? PRAYER_NAMES_BN[pKey] : pKey
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: `mt-1 font-mono-num text-sm font-semibold ${isNext ? "text-[#9F1D2C] dark:text-[#E05A68]" : "text-slate-900 dark:text-slate-100"}`,
							children: formatTime12h(timings[pKey] || "")
						})]
					}, pKey);
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						onClick: () => onNavigate("worship", { subTab: "tasbih" }),
						className: "text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-xs font-bengali text-[#926B07] dark:text-[#D4A843] font-medium",
								children: "আজ আপনি কতবার তাসবিহ পড়েছেন"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "mt-2 font-mono-num text-3xl font-bold text-[#1B3B6F] dark:text-slate-100",
								children: tasbihTodayCount.toLocaleString()
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-1 text-xs text-slate-500 font-mono-num",
								children: [
									isBn ? "মোট:" : "Lifetime:",
									" ",
									lifetimeTasbih.toLocaleString()
								]
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						onClick: () => onNavigate("worship", { subTab: "amal" }),
						className: "text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-xs font-bengali text-slate-500",
								children: isBn ? "দৈনন্দিন আমল অগ্রগতি" : "Daily Amal Progress"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-2 font-mono-num text-3xl font-bold text-[#1B3B6F] dark:text-slate-100",
								children: [
									amalCompletedCount,
									" / ",
									DAILY_AMAL_TASKS.length
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden",
								children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "h-full bg-[#B8860B]",
									style: { width: `${Math.round(amalCompletedCount / DAILY_AMAL_TASKS.length * 100)}%` }
								})
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						onClick: () => onNavigate("quran", { surah: progress.lastSurah }),
						className: "text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-xs font-bengali text-slate-500",
								children: isBn ? "কুরআন পড়ার অগ্রগতি" : "Quran Reading Progress"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "mt-2 text-xl font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100 truncate",
								children: isBn ? BENGALI_SURAH_NAMES[progress.lastSurah] || progress.lastSurahName : progress.lastSurahName
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-1 text-xs text-slate-500 font-mono-num",
								children: [
									isBn ? "আয়াত" : "Ayah",
									" ",
									progress.lastAyah,
									" · ",
									progress.readSurahs.length,
									"/114 Surahs"
								]
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						onClick: () => onNavigate("settings"),
						className: "text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-xs font-bengali text-slate-500",
								children: isBn ? "সংরক্ষিত বুকমার্ক" : "Saved Bookmarks"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "mt-2 font-mono-num text-3xl font-bold text-[#9F1D2C] dark:text-[#E05A68]",
								children: bookmarks.length
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "mt-1 text-xs text-slate-500",
								children: isBn ? "অফলাইন ও ব্যাকআপ" : "Manage offline & backup"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "space-y-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-lg font-display font-semibold text-[#1B3B6F] dark:text-slate-100",
						children: isBn ? "সকল বিভাগসমূহ" : "Explore Noor-e-Wahi"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						onClick: () => onNavigate("ai"),
						className: "text-xs font-semibold text-[#926B07] dark:text-[#E7C673] hover:underline inline-flex items-center gap-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "ইসলামী এআই প্রশ্নোত্তর" : "Ask Islamic AI" })]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "grid grid-cols-2 lg:grid-cols-3 gap-4",
					children: quickActions.map((item) => {
						const Icon = item.icon;
						return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							onClick: () => onNavigate(item.tab, { subTab: item.subTab }),
							className: "text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors space-y-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Icon, { className: `w-5 h-5 ${item.accent}` }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "font-bengali-serif font-semibold text-base text-slate-900 dark:text-slate-100",
								children: isBn ? item.titleBn : item.titleEn
							}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-xs font-bengali text-slate-500 mt-0.5",
								children: isBn ? item.descBn : item.descEn
							})] })]
						}, item.tab);
					})
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] flex flex-col justify-between gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "text-xs font-medium text-[#926B07] dark:text-[#D4A843]",
								children: [
									isBn ? "আজকের মাসনুন দোয়া" : "Daily Masnun Dua",
									" · ",
									dailyDua.source
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
								className: "text-lg font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100",
								children: isBn ? dailyDua.titleBn : dailyDua.titleEn
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "font-arabic text-2xl text-right text-slate-900 dark:text-slate-50 leading-loose",
								children: dailyDua.arabic
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm font-bengali text-slate-700 dark:text-slate-300 leading-relaxed",
								children: isBn ? dailyDua.meaningBn : dailyDua.meaningEn
							})
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						onClick: () => onNavigate("worship", { subTab: "dua" }),
						className: "text-xs font-semibold text-[#1B3B6F] dark:text-blue-400 hover:underline self-start",
						children: isBn ? "এই দোয়া পাঠ করলে কী হয়? →" : "Read virtues & full Dua library →"
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] flex flex-col justify-between gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "text-xs font-medium text-[#9F1D2C] dark:text-[#E05A68]",
								children: [isBn ? "আজকের সহীহ হাদিস" : "Daily Authentic Hadith", " · Sahih al-Bukhari & Sahih Muslim"]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
								className: "text-lg font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100",
								children: isBn ? "কাজের ফলাফল নিয়তের ওপর নির্ভরশীল" : "Actions Are Judged by Intentions"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "font-arabic text-2xl text-right text-slate-900 dark:text-slate-50 leading-loose",
								children: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm font-bengali text-slate-700 dark:text-slate-300 leading-relaxed",
								children: isBn ? "রাসূলুল্লাহ ﷺ বলেছেন: \"নিশ্চয়ই সকল কাজ নিয়তের ওপর নির্ভরশীল, এবং প্রত্যেক ব্যক্তি তা-ই পাবে যা সে নিয়ত করে।\"" : "The Prophet ﷺ said: \"Verily, actions are judged by intentions, and every person shall have what they intended.\""
							})
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						onClick: () => onNavigate("hadith"),
						className: "text-xs font-semibold text-[#1B3B6F] dark:text-blue-400 hover:underline self-start",
						children: isBn ? "কুতুবে সিত্তাহ পড়ুন →" : "Browse Kutub al-Sittah →"
					})]
				})]
			}),
			bookmarks.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 space-y-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
					className: "text-base font-semibold text-[#1B3B6F] dark:text-slate-100 flex items-center gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Bookmark, { className: "w-4 h-4 text-[#B8860B]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "সাম্প্রতিক সংরক্ষিত বুকমার্ক" : "Recently Saved Bookmarks" })]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "divide-y divide-slate-100 dark:divide-slate-800",
					children: bookmarks.slice(0, 5).map((bm) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "py-3 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-sm font-medium font-bengali text-slate-900 dark:text-slate-100 truncate",
								children: bm.title
							}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-xs text-slate-500 truncate",
								children: bm.reference
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-xs text-[#926B07] dark:text-[#D4A843] capitalize shrink-0",
							children: bm.type
						})]
					}, bm.id))
				})]
			})
		]
	});
}
// src/components/QuranModule.tsx
var JUZ_START_SURAH = [
	{
		juz: 1,
		surah: 1,
		nameBn: "আল-ফাতিহা"
	},
	{
		juz: 2,
		surah: 2,
		nameBn: "আল-বাকারা (১৪২)"
	},
	{
		juz: 3,
		surah: 2,
		nameBn: "আল-বাকারা (২৫৩)"
	},
	{
		juz: 4,
		surah: 3,
		nameBn: "আলে ইমরান (৯৩)"
	},
	{
		juz: 5,
		surah: 4,
		nameBn: "আন-নিসা (২৪)"
	},
	{
		juz: 6,
		surah: 4,
		nameBn: "আন-নিসা (১৪৮)"
	},
	{
		juz: 7,
		surah: 5,
		nameBn: "আল-মায়েদা (৮২)"
	},
	{
		juz: 8,
		surah: 6,
		nameBn: "আল-আনআম (১১১)"
	},
	{
		juz: 9,
		surah: 7,
		nameBn: "আল-আরাফ (৮৮)"
	},
	{
		juz: 10,
		surah: 8,
		nameBn: "আল-আনফাল (৪১)"
	},
	{
		juz: 11,
		surah: 9,
		nameBn: "আত-তাওবা (৯৩)"
	},
	{
		juz: 12,
		surah: 11,
		nameBn: "হূদ (৬)"
	},
	{
		juz: 13,
		surah: 12,
		nameBn: "ইউসুফ (৫৩)"
	},
	{
		juz: 14,
		surah: 15,
		nameBn: "আল-হিজর (১)"
	},
	{
		juz: 15,
		surah: 17,
		nameBn: "বনী ইসরাঈল (১)"
	},
	{
		juz: 16,
		surah: 18,
		nameBn: "আল-কাহফ (৭৫)"
	},
	{
		juz: 17,
		surah: 21,
		nameBn: "আল-আম্বিয়া (১)"
	},
	{
		juz: 18,
		surah: 23,
		nameBn: "আল-মুমিনূন (১)"
	},
	{
		juz: 19,
		surah: 25,
		nameBn: "আল-ফুরকান (২১)"
	},
	{
		juz: 20,
		surah: 27,
		nameBn: "আন-নামল (৫৬)"
	},
	{
		juz: 21,
		surah: 29,
		nameBn: "আল-আনকাবুত (৪৬)"
	},
	{
		juz: 22,
		surah: 33,
		nameBn: "আল-আহযাব (৩১)"
	},
	{
		juz: 23,
		surah: 36,
		nameBn: "ইয়াসীন (২৮)"
	},
	{
		juz: 24,
		surah: 39,
		nameBn: "আয-যুমার (৩২)"
	},
	{
		juz: 25,
		surah: 41,
		nameBn: "হামীম সাজদা (৪৭)"
	},
	{
		juz: 26,
		surah: 46,
		nameBn: "আল-আহকাফ (১)"
	},
	{
		juz: 27,
		surah: 51,
		nameBn: "আয-যারিয়াত (৩১)"
	},
	{
		juz: 28,
		surah: 58,
		nameBn: "আল-মুজাদালা (১)"
	},
	{
		juz: 29,
		surah: 67,
		nameBn: "আল-মুলক (১)"
	},
	{
		juz: 30,
		surah: 78,
		nameBn: "আন-নাবা (১)"
	}
];
function QuranModule({ settings, onUpdateSettings, bookmarks, onToggleBookmark, progress, onUpdateProgress, initialSurah }) {
	const isBn = settings.language === "bn";
	const [surahs, setSurahs] = import_react.useState([]);
	const [loadingList, setLoadingList] = import_react.useState(true);
	const [listError, setListError] = import_react.useState(null);
	const [listMode, setListMode] = import_react.useState("surah");
	const [filterText, setFilterText] = import_react.useState("");
	const [selectedSurahNum, setSelectedSurahNum] = import_react.useState(initialSurah ?? null);
	const [surahDetail, setSurahDetail] = import_react.useState(null);
	const [loadingSurah, setLoadingSurah] = import_react.useState(false);
	const [surahError, setSurahError] = import_react.useState(null);
	const [isOfflineLoaded, setIsOfflineLoaded] = import_react.useState(false);
	const [offlineSavedKeys, setOfflineSavedKeys] = import_react.useState(/* @__PURE__ */ new Set());
	const [savingOffline, setSavingOffline] = import_react.useState(false);
	const [showIntro, setShowIntro] = import_react.useState(true);
	const [wbwData, setWbwData] = import_react.useState({});
	const [loadingWbw, setLoadingWbw] = import_react.useState(false);
	const [tafsirOpen, setTafsirOpen] = import_react.useState(null);
	const [tafsirData, setTafsirData] = import_react.useState(null);
	const [loadingTafsir, setLoadingTafsir] = import_react.useState(false);
	const [tafsirError, setTafsirError] = import_react.useState(null);
	const [playingAyah, setPlayingAyah] = import_react.useState(null);
	const [autoAdvance, setAutoAdvance] = import_react.useState(true);
	const audioRef = import_react.useRef(null);
	import_react.useEffect(() => {
		if (initialSurah && initialSurah >= 1 && initialSurah <= 114) setSelectedSurahNum(initialSurah);
	}, [initialSurah]);
	import_react.useEffect(() => {
		let active = true;
		const loadSurahs = async () => {
			setLoadingList(true);
			setListError(null);
			try {
				const offlineMeta = await offlineDb.listMeta();
				if (active) setOfflineSavedKeys(new Set(offlineMeta.map((m) => m.key)));
				const cachedIndex = await offlineDb.get("quran:index");
				if (cachedIndex && active) setSurahs(cachedIndex);
				const res = await fetch(apiUrl("/api/quran/surahs"));
				if (!res.ok) throw new Error("Unable to fetch Surah index.");
				const data = await res.json();
				if (active) {
					setSurahs(data);
					await offlineDb.put("quran:index", "quran", "114 Surahs Index", data);
				}
			} catch (err) {
				if (active) setListError((prev) => prev ?? (err instanceof Error ? err.message : "Network error"));
			} finally {
				if (active) setLoadingList(false);
			}
		};
		loadSurahs();
		return () => {
			active = false;
		};
	}, []);
	import_react.useEffect(() => {
		if (!selectedSurahNum) return;
		let active = true;
		const load = async () => {
			setLoadingSurah(true);
			setSurahError(null);
			setIsOfflineLoaded(false);
			setWbwData({});
			stopAudio();
			const offlineKey = `quran:surah:${selectedSurahNum}`;
			try {
				const res = await fetch(apiUrl(`/api/quran/surah/${selectedSurahNum}?reciter=${encodeURIComponent(settings.reciter)}`));
				if (!res.ok) throw new Error("Could not reach Quran server.");
				const data = await res.json();
				if (active) {
					setSurahDetail(data);
					onUpdateProgress(data.number, data.englishName, 1);
				}
			} catch {
				const cached = await offlineDb.get(offlineKey);
				if (cached && active) {
					setSurahDetail(cached);
					setIsOfflineLoaded(true);
				} else if (active) setSurahError(isBn ? "সূরাটি লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন অথবা পূর্বে অফলাইনে সংরক্ষিত সূরা খুলুন।" : "Unable to load this Surah. Check your connection or open an offline-saved Surah.");
			} finally {
				if (active) setLoadingSurah(false);
			}
		};
		load();
		return () => {
			active = false;
		};
	}, [selectedSurahNum, settings.reciter]);
	import_react.useEffect(() => {
		if (!selectedSurahNum || !settings.showWordByWord) return;
		if (Object.keys(wbwData).length > 0) return;
		let active = true;
		setLoadingWbw(true);
		fetch(apiUrl(`/api/quran/wbw/${selectedSurahNum}`)).then((r) => r.ok ? r.json() : Promise.reject(/* @__PURE__ */ new Error("WBW unavailable"))).then((payload) => {
			if (!active) return;
			const map = {};
			for (const v of payload.verses || []) map[v.verseNumber] = v.words;
			setWbwData(map);
		}).catch(() => {}).finally(() => {
			if (active) setLoadingWbw(false);
		});
		return () => {
			active = false;
		};
	}, [
		selectedSurahNum,
		settings.showWordByWord,
		wbwData
	]);
	const stopAudio = () => {
		if (audioRef.current) {
			audioRef.current.pause();
			audioRef.current.currentTime = 0;
		}
		setPlayingAyah(null);
	};
	const playAyahAudio = (ayahNumberInSurah, audioUrl) => {
		if (!audioUrl) return;
		if (playingAyah === ayahNumberInSurah && audioRef.current && !audioRef.current.paused) {
			stopAudio();
			return;
		}
		if (!audioRef.current) audioRef.current = new Audio();
		const audio = audioRef.current;
		audio.src = audioUrl;
		audio.onended = () => {
			if (autoAdvance && surahDetail) {
				const nextIdx = surahDetail.ayahs.findIndex((a) => a.numberInSurah === ayahNumberInSurah) + 1;
				if (nextIdx < surahDetail.ayahs.length && surahDetail.ayahs[nextIdx].audio) {
					playAyahAudio(surahDetail.ayahs[nextIdx].numberInSurah, surahDetail.ayahs[nextIdx].audio);
					return;
				}
			}
			setPlayingAyah(null);
		};
		audio.onerror = () => setPlayingAyah(null);
		audio.play().catch(() => setPlayingAyah(null));
		setPlayingAyah(ayahNumberInSurah);
		if (surahDetail) onUpdateProgress(surahDetail.number, surahDetail.englishName, ayahNumberInSurah);
	};
	import_react.useEffect(() => {
		return () => stopAudio();
	}, []);
	const handleOpenTafsir = async (surah, ayah) => {
		setTafsirOpen({
			surah,
			ayah
		});
		setTafsirData(null);
		setTafsirError(null);
		setLoadingTafsir(true);
		try {
			const res = await fetch(apiUrl(`/api/quran/tafsir/${surah}/${ayah}`));
			if (!res.ok) throw new Error("Tafsir unavailable for this verse right now.");
			const data = await res.json();
			setTafsirData(data);
		} catch (err) {
			setTafsirError(err instanceof Error ? err.message : "Unable to load Tafsir.");
		} finally {
			setLoadingTafsir(false);
		}
	};
	const handleSaveOffline = async () => {
		if (!surahDetail) return;
		setSavingOffline(true);
		try {
			const key = `quran:surah:${surahDetail.number}`;
			await offlineDb.put(key, "quran", `${surahDetail.number}. ${surahDetail.englishName} (${BENGALI_SURAH_NAMES[surahDetail.number] || ""})`, surahDetail);
			setOfflineSavedKeys((prev) => new Set(prev).add(key));
		} finally {
			setSavingOffline(false);
		}
	};
	const filteredSurahs = import_react.useMemo(() => {
		const q = filterText.trim().toLowerCase();
		if (!q) return surahs;
		return surahs.filter((s) => {
			const bnName = (BENGALI_SURAH_NAMES[s.number] || "").toLowerCase();
			return String(s.number).includes(q) || s.englishName.toLowerCase().includes(q) || s.englishNameTranslation.toLowerCase().includes(q) || bnName.includes(q);
		});
	}, [surahs, filterText]);
	const isBookmarked = (surah, ayah) => bookmarks.some((b) => b.id === `quran:${surah}:${ayah}`);
	if (selectedSurahNum !== null) {
		const intro = VERIFIED_SURAH_NOTES[selectedSurahNum];
		const bnName = BENGALI_SURAH_NAMES[selectedSurahNum] || "";
		const isSaved = offlineSavedKeys.has(`quran:surah:${selectedSurahNum}`);
		return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						onClick: () => {
							stopAudio();
							setSelectedSurahNum(null);
						},
						className: "inline-flex items-center gap-2 min-h-[42px] px-3 py-2 rounded-lg text-sm font-medium text-[#1B3B6F] dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ChevronLeft, { className: "w-4 h-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "সূরা তালিকা" : "All Surahs" })]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("select", {
								value: settings.reciter,
								onChange: (e) => onUpdateSettings({ reciter: e.target.value }),
								"aria-label": "Select Quran reciter",
								className: "min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100",
								children: QURAN_RECITERS.map((r) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: r.id,
									children: isBn ? r.nameBn : r.name
								}, r.id))
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								onClick: () => onUpdateSettings({ showWordByWord: !settings.showWordByWord }),
								className: `min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${settings.showWordByWord ? "bg-[#1B3B6F] text-white border-[#1B3B6F] dark:bg-blue-600 dark:border-blue-600" : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"}`,
								children: isBn ? "শব্দে শব্দে" : "Word-by-Word"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								onClick: () => onUpdateSettings({ arabicFontSize: settings.arabicFontSize >= 36 ? 24 : settings.arabicFontSize + 4 }),
								className: "min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap",
								children: [
									"A+ (",
									settings.arabicFontSize,
									"px)"
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								onClick: handleSaveOffline,
								disabled: !surahDetail || savingOffline,
								className: `inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${isSaved ? "border-[#B8860B]/40 text-[#926B07] dark:text-[#D4A843] bg-[#FDF8EB] dark:bg-[#261E0C]" : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"}`,
								children: [isSaved ? /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Download, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: savingOffline ? "..." : isSaved ? isBn ? "অফলাইনে সংরক্ষিত" : "Saved Offline" : isBn ? "অফলাইন সেভ" : "Save Offline" })]
							})
						]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "relative overflow-hidden rounded-2xl border border-[#B8860B]/25 bg-[#1B3B6F] text-white",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("img", {
							src: "/src/assets/images/quran_manuscript_art_1798038927507.jpg",
							alt: "Illuminated Quran geometric artwork",
							referrerPolicy: "no-referrer",
							className: "absolute inset-0 w-full h-full object-cover opacity-25"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-[#102447]/95 via-[#1B3B6F]/85 to-[#102447]/90" }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "relative p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "text-xs tracking-wide text-[#E7C673] font-medium",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["Surah ", selectedSurahNum] }),
										surahDetail && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "mx-2",
												"aria-hidden": "true",
												children: "·"
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: surahDetail.revelationType === "Meccan" ? isBn ? "মক্কী" : "Makki" : isBn ? "মাদানী" : "Madani" }),
											/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "mx-2",
												"aria-hidden": "true",
												children: "·"
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "tabular-nums",
												children: [
													surahDetail.numberOfAyahs,
													" ",
													isBn ? "আয়াত" : "Ayahs"
												]
											})
										] }),
										isOfflineLoaded && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "mx-2",
											"aria-hidden": "true",
											children: "·"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "অফলাইন কপি" : "Offline copy" })] })
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
									className: "mt-1.5 text-2xl md:text-3xl font-bengali-serif font-semibold",
									children: [bnName || surahDetail?.englishName, surahDetail && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "ml-3 text-lg font-display font-medium text-blue-100",
										children: surahDetail.englishName
									})]
								}),
								surahDetail && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-1 text-xs text-blue-200",
									children: surahDetail.sourceAttribution
								})
							] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "text-right",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "font-arabic text-3xl md:text-4xl text-[#F2D68A] leading-tight",
									children: surahDetail?.name
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "mt-2 flex items-center md:justify-end gap-2",
									children: surahDetail && surahDetail.ayahs[0]?.audio && /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										onClick: () => playingAyah ? stopAudio() : playAyahAudio(surahDetail.ayahs[0].numberInSurah, surahDetail.ayahs[0].audio),
										className: "inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C99726] hover:bg-[#B8860B] text-[#0B1220] text-xs font-semibold transition-colors whitespace-nowrap",
										children: [playingAyah ? /* @__PURE__ */ import_jsx_runtime.jsx(Pause, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Play, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: playingAyah ? isBn ? "থামান" : "Stop" : isBn ? "তেলাওয়াত শুনুন" : "Play Surah" })]
									})
								})]
							})]
						})
					]
				}),
				intro && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E]",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						onClick: () => setShowIntro((v) => !v),
						className: "w-full px-5 py-3.5 flex items-center justify-between text-left",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "inline-flex items-center gap-2 text-sm font-semibold text-[#1B3B6F] dark:text-blue-300",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Info, { className: "w-4 h-4 text-[#B8860B]" }), isBn ? "সূরার পরিচিতি, ফজিলত ও শানে নুযূল" : "Surah Introduction, Virtues & Context"]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-xs text-slate-500",
							children: showIntro ? isBn ? "লুকান" : "Hide" : isBn ? "দেখুন" : "Show"
						})]
					}), showIntro && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "px-5 pb-5 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 dark:border-slate-800 pt-4 text-sm",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-xs font-semibold text-[#1B3B6F] dark:text-blue-300 mb-1",
								children: isBn ? "পটভূমি ও পরিচিতি" : "Background"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-slate-700 dark:text-slate-300 leading-relaxed font-bengali",
								children: isBn ? intro.introBn : intro.introEn
							})] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-xs font-semibold text-[#926B07] dark:text-[#D4A843] mb-1",
									children: isBn ? "প্রামাণ্য ফজিলত" : "Established Virtues"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-slate-700 dark:text-slate-300 leading-relaxed font-bengali",
									children: intro.fazilatBn
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "mt-1.5 text-xs text-slate-500",
									children: intro.fazilatSource
								})
							] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-xs font-semibold text-[#9F1D2C] dark:text-[#E05A68] mb-1",
								children: isBn ? "শানে নুযূল (আসবাবুন নুযূল)" : "Asbab al-Nuzul"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-slate-700 dark:text-slate-300 leading-relaxed font-bengali",
								children: intro.asbabAlNuzulBn
							})] })
						]
					})]
				}),
				loadingSurah && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "py-16 flex flex-col items-center justify-center text-slate-500 gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-6 h-6 animate-spin text-[#1B3B6F] dark:text-blue-400" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "text-sm",
						children: isBn ? "পবিত্র কুরআনের আয়াত লোড হচ্ছে..." : "Loading verified Quran verses..."
					})]
				}),
				surahError && !loadingSurah && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "p-6 rounded-xl border border-[#9F1D2C]/30 bg-[#FDF2F4] dark:bg-[#2B1318] text-[#9F1D2C] dark:text-[#F4A6AE] text-sm",
					children: surahError
				}),
				!loadingSurah && surahDetail && selectedSurahNum !== 9 && selectedSurahNum !== 1 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "text-center py-6 border-b border-slate-200 dark:border-slate-800",
					children: /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "font-arabic text-3xl text-[#1B3B6F] dark:text-[#F2D68A]",
						children: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
					})
				}),
				!loadingSurah && surahDetail && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "divide-y divide-slate-200 dark:divide-slate-800",
					children: surahDetail.ayahs.map((ayah) => {
						const savedBm = isBookmarked(surahDetail.number, ayah.numberInSurah);
						const isPlaying = playingAyah === ayah.numberInSurah;
						const words = wbwData[ayah.numberInSurah];
						return /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
							className: `py-7 px-3 sm:px-5 transition-colors rounded-lg ${isPlaying ? "bg-[#FDF8EB]/70 dark:bg-[#261E0C]/50" : ""}`,
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-center justify-between gap-2 mb-4",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "text-xs text-slate-500 dark:text-slate-400 font-mono-num",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "font-semibold text-[#1B3B6F] dark:text-blue-400",
												children: [
													surahDetail.number,
													":",
													ayah.numberInSurah
												]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "mx-2",
												"aria-hidden": "true",
												children: "·"
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["Juz ", ayah.juz] }),
											/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "mx-2",
												"aria-hidden": "true",
												children: "·"
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["Page ", ayah.page] }),
											ayah.sajda && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "mx-2",
												"aria-hidden": "true",
												children: "·"
											}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "text-[#9F1D2C] dark:text-[#E05A68] font-medium",
												children: isBn ? "সিজদার আয়াত" : "Sajdah"
											})] })
										]
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center gap-1",
										children: [
											ayah.audio && /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
												onClick: () => playAyahAudio(ayah.numberInSurah, ayah.audio),
												"aria-label": `Play audio for verse ${ayah.numberInSurah}`,
												className: `min-h-[38px] min-w-[38px] px-2.5 inline-flex items-center justify-center gap-1 rounded-lg text-xs font-medium transition-colors ${isPlaying ? "bg-[#B8860B] text-white" : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
												children: [isPlaying ? /* @__PURE__ */ import_jsx_runtime.jsx(Pause, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Volume2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "hidden sm:inline",
													children: isPlaying ? isBn ? "চলছে" : "Playing" : isBn ? "শুনুন" : "Audio"
												})]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
												onClick: () => handleOpenTafsir(surahDetail.number, ayah.numberInSurah),
												className: "min-h-[38px] px-2.5 inline-flex items-center gap-1 rounded-lg text-xs font-medium text-[#1B3B6F] dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx(BookOpen, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "তাফসীর" : "Tafsir" })]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("button", {
												onClick: () => onToggleBookmark({
													id: `quran:${surahDetail.number}:${ayah.numberInSurah}`,
													type: "quran",
													title: `${bnName || surahDetail.englishName} — ${ayah.numberInSurah}`,
													subtitle: ayah.bengali.slice(0, 90),
													reference: `Quran ${surahDetail.number}:${ayah.numberInSurah}`,
													arabic: ayah.arabic,
													savedAt: (/* @__PURE__ */ new Date()).toISOString()
												}),
												"aria-label": `Bookmark verse ${ayah.numberInSurah}`,
												className: `min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg transition-colors ${savedBm ? "text-[#B8860B] dark:text-[#D4A843] bg-[#FDF8EB] dark:bg-[#261E0C]" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
												children: /* @__PURE__ */ import_jsx_runtime.jsx(Bookmark, {
													className: "w-4 h-4",
													fill: savedBm ? "currentColor" : "none"
												})
											})
										]
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-arabic text-right text-slate-900 dark:text-slate-50 mb-5 select-text",
									style: { fontSize: `${settings.arabicFontSize}px` },
									children: ayah.arabic
								}),
								settings.showWordByWord && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "mb-5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800",
									children: loadingWbw && !words ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "text-xs text-slate-500",
										children: isBn ? "শব্দে শব্দে অর্থ লোড হচ্ছে..." : "Loading word-by-word meanings..."
									}) : words && words.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "flex flex-wrap flex-row-reverse gap-2.5 justify-start",
										children: words.map((w) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "px-2.5 py-2 rounded-lg bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-700 text-center min-w-[70px]",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
												className: "font-arabic text-lg text-[#1B3B6F] dark:text-blue-300 leading-relaxed",
												children: w.arabic
											}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
												className: "text-[11px] font-bengali text-slate-700 dark:text-slate-300 leading-snug",
												children: w.meaning || w.transliteration || "—"
											})]
										}, `${ayah.numberInSurah}-${w.position}`))
									}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "text-xs text-slate-500",
										children: isBn ? "এই আয়াতের শব্দে শব্দে তথ্য এই মুহূর্তে পাওয়া যায়নি।" : "Word-by-word data unavailable for this verse right now."
									})
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[16px] font-bengali text-slate-800 dark:text-slate-200 leading-relaxed max-w-3xl",
									children: ayah.bengali
								}),
								settings.showEnglishTranslation && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl",
									children: ayah.english
								})
							]
						}, ayah.number);
					})
				}),
				surahDetail && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "inline-flex items-center gap-2 cursor-pointer",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "checkbox",
							checked: autoAdvance,
							onChange: (e) => setAutoAdvance(e.target.checked),
							className: "rounded border-slate-300"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "এক আয়াত শেষে স্বয়ংক্রিয়ভাবে পরবর্তী আয়াত চালান" : "Auto-play next Ayah" })]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-3",
						children: [selectedSurahNum > 1 && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							onClick: () => setSelectedSurahNum(selectedSurahNum - 1),
							className: "text-[#1B3B6F] dark:text-blue-400 font-medium hover:underline",
							children: isBn ? "পূর্ববর্তী সূরা" : "Previous Surah"
						}), selectedSurahNum < 114 && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							onClick: () => setSelectedSurahNum(selectedSurahNum + 1),
							className: "text-[#1B3B6F] dark:text-blue-400 font-medium hover:underline",
							children: isBn ? "পরবর্তী সূরা" : "Next Surah"
						})]
					})]
				}),
				tafsirOpen && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-6",
					onClick: () => setTafsirOpen(null),
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-700 flex flex-col",
						onClick: (e) => e.stopPropagation(),
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h3", {
								className: "text-base font-semibold text-[#1B3B6F] dark:text-blue-300",
								children: [
									isBn ? "বিস্তারিত তাফসীর" : "Detailed Tafsir",
									" — ",
									tafsirOpen.surah,
									":",
									tafsirOpen.ayah
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-slate-500",
								children: tafsirData?.tafsirs[0]?.source || "Verified Quran.com Tafsir Library"
							})] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								onClick: () => setTafsirOpen(null),
								className: "min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800",
								"aria-label": "Close Tafsir",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "w-5 h-5" })
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "p-6 overflow-y-auto space-y-5",
							children: [
								loadingTafsir && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "py-12 flex items-center justify-center gap-2 text-sm text-slate-500",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-5 h-5 animate-spin text-[#B8860B]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "তাফসীর লোড হচ্ছে..." : "Loading Tafsir..." })]
								}),
								tafsirError && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-sm text-[#9F1D2C] dark:text-[#F4A6AE] bg-[#FDF2F4] dark:bg-[#2B1318] p-4 rounded-xl",
									children: tafsirError
								}),
								tafsirData?.tafsirs.map((t, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "text-xs font-semibold text-[#926B07] dark:text-[#D4A843]",
										children: t.source
									}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-sm sm:text-[15px] font-bengali leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-line",
										children: t.text
									})]
								}, i))
							]
						})]
					})
				})
			]
		});
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "relative overflow-hidden rounded-2xl border border-[#B8860B]/20 bg-[#1B3B6F] text-white p-6 md:p-8",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("img", {
						src: "/src/assets/images/quran_manuscript_art_1798038927507.jpg",
						alt: "Holy Quran manuscript illumination",
						referrerPolicy: "no-referrer",
						className: "absolute inset-0 w-full h-full object-cover opacity-20"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-[#102447]/95 via-[#1B3B6F]/88 to-[#102447]/90" }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "relative flex flex-col md:flex-row md:items-end justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-[#E7C673] font-medium",
								children: "114 Surahs · 30 Juz · 6,236 Verified Verses"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
								className: "mt-1.5 text-2xl md:text-3xl font-display font-semibold tracking-tight",
								children: isBn ? "আল-কুরআনুল কারীম" : "The Holy Quran"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-1.5 text-sm text-blue-100 max-w-xl font-bengali",
								children: isBn ? "মূল আরবি উসমানী লিপি, প্রামাণ্য বাংলা অনুবাদ, শব্দে শব্দে অর্থ, বিস্তারিত তাফসীর ও বিশ্বমানের ক্বারীদের তিলাওয়াত।" : "Authentic Uthmani Arabic script, verified Bengali & English translations, word-by-word meanings, Tafsir, and audio recitation."
							})
						] }), progress.lastSurah > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							onClick: () => setSelectedSurahNum(progress.lastSurah),
							className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C99726] hover:bg-[#B8860B] text-[#0B1220] text-sm font-semibold transition-colors whitespace-nowrap shrink-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "w-4 h-4" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
								isBn ? "পড়া চালিয়ে যান:" : "Continue:",
								" ",
								BENGALI_SURAH_NAMES[progress.lastSurah] || progress.lastSurahName,
								" (",
								progress.lastAyah,
								")"
							] })]
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 w-fit",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						onClick: () => setListMode("surah"),
						className: `min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${listMode === "surah" ? "bg-white dark:bg-[#111B2E] text-[#1B3B6F] dark:text-blue-300 shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
						children: isBn ? "১১৪ সূরা" : "114 Surahs"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						onClick: () => setListMode("juz"),
						className: `min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${listMode === "juz" ? "bg-white dark:bg-[#111B2E] text-[#1B3B6F] dark:text-blue-300 shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
						children: isBn ? "৩০ পারা (জুজ)" : "30 Juz"
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "relative flex-1 max-w-sm",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "text",
						value: filterText,
						onChange: (e) => setFilterText(e.target.value),
						placeholder: isBn ? "সূরার নাম বা নম্বর খুঁজুন..." : "Filter Surah by name or number...",
						className: "w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B6F]/30"
					})]
				})]
			}),
			loadingList && surahs.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "py-12 flex items-center justify-center gap-2 text-sm text-slate-500",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-5 h-5 animate-spin text-[#1B3B6F]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "সূরা তালিকা লোড হচ্ছে..." : "Loading Surahs..." })]
			}),
			listError && surahs.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "p-5 rounded-xl border border-[#9F1D2C]/30 bg-[#FDF2F4] dark:bg-[#2B1318] text-sm text-[#9F1D2C] dark:text-[#F4A6AE]",
				children: listError
			}),
			listMode === "surah" ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5",
				children: filteredSurahs.map((s) => {
					const bnTitle = BENGALI_SURAH_NAMES[s.number] || s.englishName;
					const isOffline = offlineSavedKeys.has(`quran:surah:${s.number}`);
					return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						onClick: () => setSelectedSurahNum(s.number),
						className: "group text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors flex items-center justify-between gap-3 min-h-[76px]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-3.5 min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "w-10 h-10 shrink-0 rounded-lg border border-[#1B3B6F]/20 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-900 flex items-center justify-center font-mono-num text-sm font-semibold text-[#1B3B6F] dark:text-blue-300 group-hover:bg-[#1B3B6F] group-hover:text-white transition-colors",
								children: s.number
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "font-bengali font-semibold text-sm text-slate-900 dark:text-slate-100 truncate",
									children: isBn ? bnTitle : s.englishName
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5",
									children: [
										isBn ? s.englishName : bnTitle,
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "mx-1.5",
											"aria-hidden": "true",
											children: "·"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "tabular-nums",
											children: [
												s.numberOfAyahs,
												" ",
												isBn ? "আয়াত" : "ayahs"
											]
										}),
										isOffline && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "mx-1.5",
											"aria-hidden": "true",
											children: "·"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-[#926B07] dark:text-[#D4A843]",
											children: isBn ? "অফলাইন" : "Saved"
										})] })
									]
								})]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "font-arabic text-xl text-[#1B3B6F] dark:text-[#E7C673] shrink-0",
							children: s.name.replace("سُورَةُ ", "")
						})]
					}, s.number);
				})
			}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3",
				children: JUZ_START_SURAH.map((j) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					onClick: () => setSelectedSurahNum(j.surah),
					className: "p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 text-left transition-colors",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "font-mono-num text-xs text-[#926B07] dark:text-[#D4A843] font-semibold",
						children: isBn ? `পারা ${j.juz}` : `Juz ${j.juz}`
					}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mt-1 font-bengali text-sm font-medium text-slate-900 dark:text-slate-100",
						children: j.nameBn
					})]
				}, j.juz))
			})
		]
	});
}
// src/components/HadithModule.tsx
function HadithModule({ settings, bookmarks, onToggleBookmark }) {
	const isBn = settings.language === "bn";
	const [collections, setCollections] = import_react.useState([]);
	const [selectedCol, setSelectedCol] = import_react.useState(null);
	const [sections, setSections] = import_react.useState([]);
	const [loadingSections, setLoadingSections] = import_react.useState(false);
	const [selectedSection, setSelectedSection] = import_react.useState(null);
	const [chapterData, setChapterData] = import_react.useState(null);
	const [loadingChapter, setLoadingChapter] = import_react.useState(false);
	const [errorMsg, setErrorMsg] = import_react.useState(null);
	const [filterText, setFilterText] = import_react.useState("");
	const [offlineKeys, setOfflineKeys] = import_react.useState(/* @__PURE__ */ new Set());
	const [savingOffline, setSavingOffline] = import_react.useState(false);
	import_react.useEffect(() => {
		fetch(apiUrl("/api/hadith/collections")).then((r) => r.json()).then((data) => setCollections(data)).catch(() => {});
		offlineDb.listMeta().then((m) => setOfflineKeys(new Set(m.map((i) => i.key))));
	}, []);
	const openCollection = async (col) => {
		setSelectedCol(col);
		setSelectedSection(null);
		setChapterData(null);
		setErrorMsg(null);
		setLoadingSections(true);
		try {
			const res = await fetch(apiUrl(`/api/hadith/${col.id}/sections`));
			if (!res.ok) throw new Error("Unable to load chapters.");
			const data = await res.json();
			setSections(data);
		} catch {
			setSections(Array.from({ length: 10 }, (_, i) => ({
				id: i + 1,
				name: `Book / Chapter ${i + 1}`,
				first: null,
				last: null
			})));
			setErrorMsg(isBn ? "অধ্যায় তালিকা পুরোপুরি লোড করা যায়নি; নিচের অধ্যায়গুলো সরাসরি খুলে দেখতে পারেন।" : "Chapter titles could not be loaded completely; you can still open chapters directly.");
		} finally {
			setLoadingSections(false);
		}
	};
	const openSection = async (colId, secId) => {
		setSelectedSection(secId);
		setChapterData(null);
		setErrorMsg(null);
		setLoadingChapter(true);
		const offlineKey = `hadith:${colId}:${secId}`;
		try {
			const res = await fetch(apiUrl(`/api/hadith/${colId}/section/${secId}`));
			if (!res.ok) throw new Error("Unable to load Hadith chapter.");
			const payload = await res.json();
			setChapterData(payload);
		} catch {
			const cached = await offlineDb.get(offlineKey);
			if (cached) setChapterData(cached);
			else setErrorMsg(isBn ? "হাদিস অধ্যায়টি লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে পুনরায় চেষ্টা করুন।" : "Unable to load this Hadith chapter. Please check your connection and try again.");
		} finally {
			setLoadingChapter(false);
		}
	};
	const handleSaveChapterOffline = async () => {
		if (!chapterData || !selectedCol) return;
		setSavingOffline(true);
		try {
			const key = `hadith:${selectedCol.id}:${chapterData.section}`;
			await offlineDb.put(key, "hadith", `${selectedCol.nameEn} — Book ${chapterData.section}`, chapterData);
			setOfflineKeys((prev) => new Set(prev).add(key));
		} finally {
			setSavingOffline(false);
		}
	};
	if (selectedCol && selectedSection !== null) {
		const key = `hadith:${selectedCol.id}:${selectedSection}`;
		const isSaved = offlineKeys.has(key);
		const visibleHadiths = (chapterData?.hadiths || []).filter((h) => {
			if (!filterText.trim()) return true;
			const q = filterText.trim().toLowerCase();
			return String(h.hadithNumber).includes(q) || h.bengali.toLowerCase().includes(q) || h.english.toLowerCase().includes(q) || h.arabic.includes(q);
		});
		return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						onClick: () => {
							setSelectedSection(null);
							setFilterText("");
						},
						className: "inline-flex items-center gap-2 min-h-[42px] px-3 py-2 rounded-lg text-sm font-medium text-[#1B3B6F] dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ChevronLeft, { className: "w-4 h-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? selectedCol.nameBn : selectedCol.nameEn })]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "relative",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "text",
								value: filterText,
								onChange: (e) => setFilterText(e.target.value),
								placeholder: isBn ? "হাদিস নম্বর বা শব্দ..." : "Number or keyword...",
								className: "min-h-[40px] pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E]"
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							onClick: handleSaveChapterOffline,
							disabled: !chapterData || savingOffline,
							className: `inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap ${isSaved ? "border-[#B8860B]/40 bg-[#FDF8EB] dark:bg-[#261E0C] text-[#926B07] dark:text-[#D4A843]" : "border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E]"}`,
							children: [isSaved ? /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Download, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isSaved ? isBn ? "সংরক্ষিত" : "Saved" : isBn ? "অফলাইন সেভ" : "Save Offline" })]
						})]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "rounded-xl p-5 bg-[#1B3B6F] text-white",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "text-xs text-[#E7C673]",
							children: [
								selectedCol.nameEn,
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "mx-2",
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["Book ", selectedSection] }),
								chapterData && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "mx-2",
									"aria-hidden": "true",
									children: "·"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: chapterData.sourceAttribution })] })
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "mt-1 text-xl font-semibold",
							children: chapterData?.sectionName || `Chapter ${selectedSection}`
						}),
						chapterData && !chapterData.bengaliAvailable && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1.5 text-xs text-amber-200 font-bengali",
							children: "নোট: এই অধ্যায়ের বাংলা অনুবাদ বর্তমানে ওপেন ডেটাবেসে অনুপস্থিত; মূল আরবি ও প্রামাণ্য ইংরেজি অনুবাদ প্রদর্শিত হচ্ছে।"
						})
					]
				}),
				loadingChapter && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "py-16 flex flex-col items-center justify-center gap-3 text-slate-500",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-6 h-6 animate-spin text-[#1B3B6F] dark:text-blue-400" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "text-sm",
						children: isBn ? "প্রামাণ্য হাদিস লোড হচ্ছে..." : "Loading verified Hadith narrations..."
					})]
				}),
				errorMsg && !loadingChapter && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "p-5 rounded-xl border border-[#9F1D2C]/30 bg-[#FDF2F4] dark:bg-[#2B1318] text-sm text-[#9F1D2C] dark:text-[#F4A6AE]",
					children: errorMsg
				}),
				!loadingChapter && visibleHadiths.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "divide-y divide-slate-200 dark:divide-slate-800",
					children: visibleHadiths.map((h) => {
						const bmId = `hadith:${selectedCol.id}:${h.hadithNumber}`;
						const isBm = bookmarks.some((b) => b.id === bmId);
						const primaryGrade = h.grades?.[0]?.grade || (selectedCol.id === "bukhari" || selectedCol.id === "muslim" ? "Sahih (Collection Standard)" : "Verify individual grading");
						return /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
							className: "py-6 space-y-4",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "text-xs text-slate-500 dark:text-slate-400 font-mono-num",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "font-semibold text-[#1B3B6F] dark:text-blue-400",
												children: [
													isBn ? selectedCol.nameBn : selectedCol.nameEn,
													" #",
													h.hadithNumber
												]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "mx-2",
												"aria-hidden": "true",
												children: "·"
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
												"Book ",
												h.reference.book,
												", Hadith ",
												h.reference.hadith
											] }),
											/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "mx-2",
												"aria-hidden": "true",
												children: "·"
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "inline-flex items-center gap-1 text-[#926B07] dark:text-[#D4A843] font-medium font-sans",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "w-3.5 h-3.5" }), primaryGrade]
											})
										]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										onClick: () => onToggleBookmark({
											id: bmId,
											type: "hadith",
											title: `${selectedCol.nameEn} #${h.hadithNumber}`,
											subtitle: (h.bengali || h.english).slice(0, 110),
											reference: `${selectedCol.nameEn}, Book ${h.reference.book}, Hadith ${h.reference.hadith}`,
											arabic: h.arabic,
											savedAt: (/* @__PURE__ */ new Date()).toISOString()
										}),
										"aria-label": `Bookmark hadith ${h.hadithNumber}`,
										className: `min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg ${isBm ? "text-[#B8860B] dark:text-[#D4A843] bg-[#FDF8EB] dark:bg-[#261E0C]" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
										children: /* @__PURE__ */ import_jsx_runtime.jsx(Bookmark, {
											className: "w-4 h-4",
											fill: isBm ? "currentColor" : "none"
										})
									})]
								}),
								h.arabic && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-arabic text-2xl text-right text-slate-900 dark:text-slate-50 leading-loose",
									children: h.arabic
								}),
								h.bengali && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[16px] font-bengali leading-relaxed text-slate-800 dark:text-slate-200 max-w-3xl",
									children: h.bengali
								}),
								h.english && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-sm leading-relaxed text-slate-600 dark:text-slate-400 max-w-3xl",
									children: h.english
								}),
								h.grades.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "text-xs text-slate-500 dark:text-slate-400 pt-1",
									children: [
										isBn ? "সনদ মূল্যায়ন:" : "Scholarly Gradings:",
										" ",
										h.grades.map((g, idx) => /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [idx > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "mx-1.5",
											children: "·"
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
											g.name,
											": ",
											/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
												className: "font-medium text-slate-700 dark:text-slate-300",
												children: g.grade
											})
										] })] }, idx))
									]
								})
							]
						}, h.hadithNumber);
					})
				})
			]
		});
	}
	if (selectedCol) return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
				onClick: () => {
					setSelectedCol(null);
					setSections([]);
					setErrorMsg(null);
				},
				className: "inline-flex items-center gap-2 min-h-[42px] px-3 py-2 rounded-lg text-sm font-medium text-[#1B3B6F] dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(ChevronLeft, { className: "w-4 h-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "কুতুবে সিত্তাহ" : "Kutub al-Sittah" })]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "pb-5 border-b border-slate-200 dark:border-slate-800",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "font-arabic text-3xl text-[#B8860B] dark:text-[#D4A843] mb-1",
						children: selectedCol.nameAr
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-2xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100",
						children: isBn ? selectedCol.nameBn : selectedCol.nameEn
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-1 text-sm text-slate-600 dark:text-slate-400 font-bengali",
						children: [
							selectedCol.compiler,
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mx-2",
								"aria-hidden": "true",
								children: "·"
							}),
							selectedCol.authenticityNote
						]
					})
				]
			}),
			errorMsg && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "p-4 rounded-xl bg-[#FDF8EB] dark:bg-[#261E0C] border border-[#B8860B]/30 text-xs text-[#926B07] dark:text-[#D4A843]",
				children: errorMsg
			}),
			loadingSections ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "py-12 flex items-center justify-center gap-2 text-sm text-slate-500",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-5 h-5 animate-spin text-[#1B3B6F]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "অধ্যায়সমূহ লোড হচ্ছে..." : "Loading chapters..." })]
			}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
				children: sections.map((sec) => {
					const saved = offlineKeys.has(`hadith:${selectedCol.id}:${sec.id}`);
					return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						onClick: () => openSection(selectedCol.id, sec.id),
						className: "text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "text-xs font-mono-num text-[#926B07] dark:text-[#D4A843]",
							children: [
								"Book ",
								sec.id,
								sec.first && sec.last ? ` · #${sec.first}–${sec.last}` : "",
								saved ? " · Offline" : ""
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "mt-1 text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug",
							children: sec.name
						})]
					}, sec.id);
				})
			})
		]
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "pb-5 border-b border-slate-200 dark:border-slate-800",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-medium text-[#926B07] dark:text-[#D4A843]",
					children: "Verified Open Hadith API · Arabic, Bengali & English"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-1 text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100",
					children: isBn ? "কুতুবে সিত্তাহ — ছয়টি প্রসিদ্ধ হাদিস গ্রন্থ" : "Kutub al-Sittah — Six Major Hadith Collections"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1.5 text-sm text-slate-600 dark:text-slate-400 font-bengali max-w-2xl",
					children: isBn ? "প্রতিটি হাদিসে মূল আরবি, প্রামাণ্য অনুবাদ, অধ্যায় ও হাদিস নম্বর এবং প্রযোজ্য ক্ষেত্রে মুহাদ্দিসীনের সনদ মূল্যায়ন প্রদর্শিত হয়। কোনো কল্পিত বা অযাচাইকৃত হাদিস এখানে যুক্ত করা হয় না।" : "Authentic narrations served directly from verified open Hadith editions with book numbers, hadith numbers, and individual scholarly grading notes."
				})
			]
		}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
			children: collections.map((col, idx) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
				onClick: () => openCollection(col),
				className: "group text-left p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#1B3B6F]/50 dark:hover:border-blue-400/50 transition-colors flex flex-col justify-between gap-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "w-10 h-10 rounded-xl bg-[#1B3B6F]/8 dark:bg-blue-500/10 flex items-center justify-center text-[#1B3B6F] dark:text-blue-300",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ScrollText, { className: "w-5 h-5" })
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "font-arabic text-2xl text-[#B8860B] dark:text-[#D4A843]",
							children: col.nameAr
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mt-4 text-xs text-slate-500 font-mono-num",
						children: [
							"0",
							idx + 1,
							" · ",
							col.authenticityNote
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "mt-1 text-lg font-bengali-serif font-semibold text-slate-900 dark:text-slate-100",
						children: isBn ? col.nameBn : col.nameEn
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-2 text-sm font-bengali text-slate-600 dark:text-slate-400 leading-relaxed",
						children: isBn ? col.descriptionBn : col.descriptionEn
					})
				] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex items-center justify-between",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "truncate",
						children: col.compiler
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "text-[#1B3B6F] dark:text-blue-400 font-semibold shrink-0 ml-2",
						children: [isBn ? "খুলুন" : "Browse", " →"]
					})]
				})]
			}, col.id))
		})]
	});
}
// src/data/knowledgeAndGhazals.ts
var KNOWLEDGE_CATEGORIES = [
	{
		id: "all",
		bn: "সব বিষয়",
		en: "All"
	},
	{
		id: "prophets",
		bn: "নবীদের জীবনী",
		en: "Prophets"
	},
	{
		id: "caliphs",
		bn: "খুলাফায়ে রাশেদীন",
		en: "4 Rightly Guided Caliphs"
	},
	{
		id: "sahaba",
		bn: "সাহাবীদের জীবনী",
		en: "Sahaba"
	},
	{
		id: "history",
		bn: "ইসলামের ইতিহাস",
		en: "Islamic History"
	},
	{
		id: "scholars",
		bn: "ইসলামী স্কলার",
		en: "Scholars"
	},
	{
		id: "events",
		bn: "গুরুত্বপূর্ণ ঘটনাবলি",
		en: "Major Events"
	},
	{
		id: "akhlaq",
		bn: "আখলাক ও আদব",
		en: "Akhlaq & Adab"
	},
	{
		id: "parenting",
		bn: "ইসলামী প্যারেন্টিং",
		en: "Parenting"
	},
	{
		id: "lessons",
		bn: "কুরআন-সুন্নাহর শিক্ষা",
		en: "Lessons"
	}
];
var KNOWLEDGE_ARTICLES = [
	{
		id: "prophet-muhammad",
		category: "prophets",
		titleBn: "হযরত মুহাম্মাদ ﷺ — সর্বশেষ ও সর্বশ্রেষ্ঠ নবী",
		titleEn: "Prophet Muhammad ﷺ — The Seal of the Prophets",
		eraOrSubtitle: "570 – 632 CE · Makkah & Madinah",
		summaryBn: "সমগ্র মানবজাতির জন্য রহমতস্বরূপ প্রেরিত শেষ নবী; যাঁর জীবন চরিত্র, ক্ষমা, ন্যায়বিচার ও সততার উজ্জ্বল দৃষ্টান্ত।",
		summaryEn: "Sent as a mercy to all worlds, embodying honesty, compassion, justice, and unwavering devotion to Allah.",
		bodyBn: [
			"হযরত মুহাম্মাদ ﷺ মক্কার কুরাইশ বংশে জন্মগ্রহণ করেন। নবুওয়াত লাভের পূর্ব থেকেই তিনি সততা ও আমানতদারিতার জন্য \"আল-আমীন\" (বিশ্বস্ত) উপাধিতে পরিচিত ছিলেন।",
			"চল্লিশ বছর বয়সে হেরা গুহায় তাঁর ওপর প্রথম ওহী নাজিল হয়: \"পড়ুন, আপনার রবের নামে যিনি সৃষ্টি করেছেন।\" (সূরা আল-আলাক ৯৬:১)। ২৩ বছরের নবুওয়াতি জীবনে তিনি তাওহীদের আলো ও ন্যায়ের সমাজ প্রতিষ্ঠা করেন।",
			"মক্কা বিজয়ের দিনেও তিনি তাঁর চরম শত্রুদের সাধারণ ক্ষমা ঘোষণা করে মানব ইতিহাসে ক্ষমার অনন্য উদাহরণ স্থাপন করেন।"
		],
		bodyEn: [
			"Born in Makkah, Prophet Muhammad ﷺ was universally known as Al-Amin (the Trustworthy) long before receiving revelation.",
			"At age forty in the cave of Hira, the first revelation descended: \"Read in the name of your Lord who created.\" (96:1). Over twenty-three years he established Tawhid, dignity, and social justice.",
			"At the conquest of Makkah, he granted general amnesty to former adversaries, demonstrating mercy over vengeance."
		],
		sources: [
			"Al-Quran (21:107, 68:4)",
			"Ar-Raheeq Al-Makhtum",
			"Sahih al-Bukhari"
		],
		lessonsBn: [
			"সকল পরিস্থিতিতে সত্যবাদিতা ও আমানত রক্ষা করা",
			"ক্ষমতা থাকাকালীনও ক্ষমা ও নম্রতা দেখানো",
			"পরিবার ও সমাজের প্রতি দায়িত্বশীল হওয়া"
		]
	},
	{
		id: "prophet-ibrahim",
		category: "prophets",
		titleBn: "হযরত ইবরাহীম (আ.) — আল্লাহর বন্ধু (খলীলুল্লাহ)",
		titleEn: "Prophet Ibrahim (AS) — Khalilullah",
		eraOrSubtitle: "Father of Prophets · Makkah",
		summaryBn: "তাওহীদে অবিচলতা, আত্মত্যাগ এবং পবিত্র কাবা নির্মাণের অমর ইতিহাস।",
		summaryEn: "A model of steadfast monotheism, sacrifice, and rebuilding the Sacred Kaaba.",
		bodyBn: ["হযরত ইবরাহীম (আ.) যুক্তি ও হৃদয়ের আলোয় মূর্তিপূজা প্রত্যাখ্যান করে একমাত্র আল্লাহর ইবাদতের ডাক দেন। আগুনে নিক্ষিপ্ত হয়েও তিনি আল্লাহর ওপর ভরসা হারাননি।", "তিনি এবং তাঁর পুত্র হযরত ইসমাঈল (আ.) পবিত্র কাবা পুনর্নির্মাণ করেন এবং মক্কার জন্য শান্তি ও বরকতের দোয়া করেন (সূরা আল-বাকারা ২:১২৭)।"],
		bodyEn: ["Ibrahim (AS) stood unwaveringly for pure monotheism, refusing idol worship and remaining steadfast through severe trials.", "Together with his son Ismail (AS), he raised the foundations of the Kaaba and prayed for peace and guidance for generations to come."],
		sources: ["Al-Quran (2:124–127, 21:69, 37:100–111)"],
		lessonsBn: ["কঠিন পরীক্ষায়ও আল্লাহর ওপর পূর্ণ তাওয়াক্কুল", "সন্তান ও পরিবারের ঈমানের জন্য নিয়মিত দোয়া করা"]
	},
	{
		id: "prophet-musa",
		category: "prophets",
		titleBn: "হযরত মূসা (আ.) ও তাওয়াক্কুলের শিক্ষা",
		titleEn: "Prophet Musa (AS) & Steadfast Trust",
		eraOrSubtitle: "Bani Israel · Egypt & Sinai",
		summaryBn: "ফেরাউনের অত্যাচারের বিরুদ্ধে সত্যের সাহসী কণ্ঠ এবং বিপদে আল্লাহর সাহায্যে অটল বিশ্বাস।",
		summaryEn: "A courageous voice of truth against tyranny, exemplifying reliance upon Allah at the sea.",
		bodyBn: ["পবিত্র কুরআনে সবচেয়ে বেশি বর্ণিত নবী হযরত মূসা (আ.)। যখন সামনে উত্তাল সমুদ্র ও পেছনে ফেরাউনের সেনাবাহিনী, তখন তিনি দৃঢ়কণ্ঠে বলেছিলেন: \"কখনোই নয়! নিশ্চয়ই আমার সাথে আমার রব আছেন, তিনি আমাকে পথ দেখাবেন।\" (সূরা আশ-শুআরা ২৬:৬২)।"],
		bodyEn: ["The most frequently mentioned Prophet in the Quran. When cornered between the sea and Pharaoh’s army, he declared: \"No indeed! My Lord is with me; He will guide me.\" (26:62)."],
		sources: ["Al-Quran (20:1–98, 26:62, 28:1–43)"],
		lessonsBn: ["অসম্ভব মনে হওয়া সংকটেও আল্লাহর সাহায্য প্রত্যাশা করা", "কাজের আগে বিনয়ের সাথে দোয়া করা (রাব্বিশরাহলী সাদরী)"]
	},
	{
		id: "prophet-yusuf",
		category: "prophets",
		titleBn: "হযরত ইউসুফ (আ.) — ধৈর্য ও চারিত্রিক পবিত্রতা",
		titleEn: "Prophet Yusuf (AS) — Patience & Integrity",
		eraOrSubtitle: "Ahsanul Qasas (Best of Stories)",
		summaryBn: "কূপ থেকে কারাগার এবং কারাগার থেকে মিসরের নেতৃত্ব—সর্বাবস্থায় তাকওয়া ও ক্ষমার অনুপম দৃষ্টান্ত।",
		summaryEn: "From betrayal to imprisonment and leadership, illustrating unshakeable chastity, wisdom, and forgiveness.",
		bodyBn: ["কুরআনে সূরা ইউসুফকে \"আহসানুল কাসাস\" বা শ্রেষ্ঠ কাহিনী বলা হয়েছে। ভাইদের ষড়যন্ত্র, দাসত্ব ও অন্যায় কারাবাস সহ্য করেও তিনি আল্লাহভীতি ছাড়েননি। ক্ষমতা পাওয়ার পর ভাইদের ক্ষমা করে বলেছিলেন: \"আজ তোমাদের বিরুদ্ধে কোনো অভিযোগ নেই।\""],
		bodyEn: ["Called \"the best of stories\" in Surah Yusuf, his journey teaches steadfastness against temptation, wise governance, and forgiving those who wronged us."],
		sources: ["Al-Quran, Surah Yusuf (12:1–111)"],
		lessonsBn: ["প্রলোভনের মুখে চারিত্রিক পবিত্রতা রক্ষা", "বিজয়ের মুহূর্তে প্রতিশোধ নয়, ক্ষমা প্রদর্শন"]
	},
	{
		id: "caliph-abu-bakr",
		category: "caliphs",
		titleBn: "হযরত আবু বকর সিদ্দীক (রা.) — প্রথম খলিফা",
		titleEn: "Abu Bakr as-Siddiq (RA) — First Caliph",
		eraOrSubtitle: "632 – 634 CE · Caliphate",
		summaryBn: "ইসলামের কঠিন সময়ে প্রথম সারির সহযোদ্ধা, কুরআন সংকলনের সূচনাকারী এবং মুসলিম উম্মাহর ঐক্যের রক্ষক।",
		summaryEn: "Closest companion of the Prophet ﷺ, unifier of the early Ummah, and initiator of compiling the Quran into a single Mushaf.",
		bodyBn: ["নবীজী ﷺ-এর মিরাজের ঘটনা বিনা দ্বিধায় বিশ্বাস করায় তিনি \"সিদ্দীক\" উপাধি লাভ করেন। তাঁর খিলাফতকালেই হযরত যায়েদ বিন সাবিত (রা.)-এর তত্ত্বাবধানে প্রথম লিখিত কুরআন একত্রিত করার কাজ শুরু হয়।"],
		bodyEn: ["Given the title As-Siddiq for immediate belief in the truth, he safeguarded early unity and initiated the formal compilation of the Quranic manuscript."],
		sources: ["Sahih al-Bukhari (Virtues of Companions)", "Al-Bidayah wan-Nihayah"],
		lessonsBn: ["সত্যের প্রতি নিঃশর্ত আস্থা", "বিনয় ও দায়িত্বশীল নেতৃত্ব"]
	},
	{
		id: "caliph-umar",
		category: "caliphs",
		titleBn: "হযরত উমর ইবনুল খাত্তাব (রা.) — দ্বিতীয় খলিফা",
		titleEn: "Umar ibn al-Khattab (RA) — Second Caliph",
		eraOrSubtitle: "634 – 644 CE · Al-Faruq",
		summaryBn: "ন্যায়বিচার, সরল জীবনযাপন এবং রাষ্ট্রব্যবস্থা ও হিজরী সন প্রবর্তনের জন্য চিরস্মরণীয়।",
		summaryEn: "Remembered globally for uncompromising justice, personal humility, administrative reforms, and establishing the Hijri calendar.",
		bodyBn: ["সত্য ও মিথ্যার পার্থক্যকারী হিসেবে তাঁকে \"আল-ফারুক\" বলা হয়। তাঁর আমলে রাষ্ট্রীয় কোষাগার (বায়তুল মাল), বিচারব্যবস্থা ও হিজরী ক্যালেন্ডার প্রাতিষ্ঠানিক রূপ পায়। তিনি রাতের আঁধারে প্রজাদের খোঁজ নিতেন।"],
		bodyEn: ["Known as Al-Faruq, Umar (RA) institutionalized public welfare (Bayt al-Mal), judicial fairness, and the Hijri calendar while living modestly."],
		sources: ["Sahih al-Bukhari", "Tarikh at-Tabari"],
		lessonsBn: ["ক্ষমতার আসনে থেকেও সাধারণ মানুষের পাশে থাকা", "আইনের চোখে সকল মানুষের সমতা"]
	},
	{
		id: "caliph-uthman",
		category: "caliphs",
		titleBn: "হযরত উসমান ইবনে আফফান (রা.) — তৃতীয় খলিফা",
		titleEn: "Uthman ibn Affan (RA) — Third Caliph",
		eraOrSubtitle: "644 – 656 CE · Zun-Nurayn",
		summaryBn: "অসীম দানশীলতা ও লজ্জাশীলতার প্রতীক; সমগ্র মুসলিম বিশ্বের জন্য কুরআনের প্রমিত কপি প্রেরণকারী।",
		summaryEn: "Celebrated for generosity, modesty, and commissioning the standardized Uthmani Mushaf distributed across Muslim lands.",
		bodyBn: ["নবীজী ﷺ-এর দুই কন্যাকে বিবাহ করার কারণে তিনি \"যুন-নূরাইন\" নামে পরিচিত। তিনি নিজ অর্থে মদিনার বিরে রুমা কূপ ক্রয় করে মুসলমানদের জন্য ওয়াকফ করেন এবং কুরআনুল কারীমের প্রমিত কপি প্রস্তুত করে বিভিন্ন অঞ্চলে প্রেরণ করেন।"],
		bodyEn: ["He funded the public well of Rumah in Madinah and oversaw the distribution of standardized copies of the Holy Quran to preserve unity in recitation."],
		sources: ["Sahih al-Bukhari (Compilation of Quran)"],
		lessonsBn: ["জনকল্যাণে নিঃস্বার্থ দানশীলতা", "কুরআনের বিশুদ্ধতা রক্ষায় যত্নবান হওয়া"]
	},
	{
		id: "caliph-ali",
		category: "caliphs",
		titleBn: "হযরত আলী ইবনে আবী তালিব (রা.) — চতুর্থ খলিফা",
		titleEn: "Ali ibn Abi Talib (RA) — Fourth Caliph",
		eraOrSubtitle: "656 – 661 CE · Scholar & Judge",
		summaryBn: "গভীর জ্ঞান, বীরত্ব, ন্যায়নিষ্ঠ বিচার ও দুনিয়াবিমুখতার উজ্জ্বল দৃষ্টান্ত।",
		summaryEn: "Renowned for profound knowledge, courage, eloquence, and judicial wisdom.",
		bodyBn: ["বালকদের মধ্যে সর্বপ্রথম ইসলাম গ্রহণকারী হযরত আলী (রা.) শৈশব থেকেই রাসূলুল্লাহ ﷺ-এর সান্নিধ্যে লালিত হন। কুরআন-হাদিসের গভীর জ্ঞান ও ন্যায়বিচারের জন্য তিনি সাহাবীদের মাঝে বিশেষভাবে সমাদৃত ছিলেন।"],
		bodyEn: ["Raised in the household of the Prophet ﷺ, Ali (RA) was widely admired for deep legal insight, bravery, and humility."],
		sources: ["Sahih al-Bukhari", "Sahih Muslim"],
		lessonsBn: ["জ্ঞান অর্জনে নিরলস প্রচেষ্টা", "ক্রোধ সংবরণ করে সত্যের পথে অবিচল থাকা"]
	},
	{
		id: "sahaba-bilal",
		category: "sahaba",
		titleBn: "হযরত বিলাল ইবনে রাবাহ (রা.) — প্রথম মুয়াজ্জিন",
		titleEn: "Bilal ibn Rabah (RA) — First Muazzin",
		eraOrSubtitle: "Companion & Symbol of Equality",
		summaryBn: "অমানবিক নির্যাতনের মুখেও \"আহাদ, আহাদ\" ধ্বনি এবং ইসলামের বর্ণবৈষম্যহীন সাম্যের জীবন্ত প্রমাণ।",
		summaryEn: "Endured severe persecution affirming \"Ahad, Ahad\" and became the first Muazzin of Islam.",
		bodyBn: ["তপ্ত মরুভূমিতে বুকে ভারী পাথর চাপানো অবস্থাতেও তিনি তাওহীদ ছাড়েননি। হযরত আবু বকর (রা.) তাঁকে মুক্ত করেন এবং নবীজী ﷺ তাঁকে মসজিদে নববী ও পবিত্র কাবার ছাদে প্রথম আজান দেওয়ার বিরল সম্মান দান করেন।"],
		bodyEn: ["Freed by Abu Bakr (RA), Bilal was honored with calling the very first Adhan in Islam, embodying Islam’s principle that honor comes from piety alone."],
		sources: ["Sahih al-Bukhari", "Sirah Ibn Hisham"],
		lessonsBn: ["মানুষের প্রকৃত মর্যাদা বর্ণ বা সম্পদে নয়, বরং তাকওয়ায়"]
	},
	{
		id: "history-golden-age",
		category: "history",
		titleBn: "ইসলামী জ্ঞান-বিজ্ঞানের সোনালী যুগ",
		titleEn: "Scholarship & Science in Islamic History",
		eraOrSubtitle: "8th – 14th Century CE",
		summaryBn: "চিকিৎসা, গণিত, জ্যোতির্বিজ্ঞান ও হাদিস সংকলনে মুসলিম পণ্ডিতদের যুগান্তকারী অবদান।",
		summaryEn: "Centuries of rigorous scholarship spanning Hadith sciences, medicine, algebra, optics, and astronomy.",
		bodyBn: ["ইসলামের জ্ঞানচর্চার প্রেরণায় বাগদাদ, কর্ডোভা ও কায়রোয় গড়ে ওঠে বিশাল গ্রন্থাগার ও শিক্ষাপ্রতিষ্ঠান। ইমাম বুখারী ও মুসলিম হাদিস যাচাইয়ের অনন্য পদ্ধতি প্রবর্তন করেন; পাশাপাশি ইবনে সিনা (চিকিৎসা), আল-খাওয়ারিজমি (বীজগণিত) এবং ইবনুল হাইথাম (আলোকবিজ্ঞান) মানব সভ্যতাকে সমৃদ্ধ করেন।"],
		bodyEn: ["Libraries in Baghdad, Cordoba, and Cairo nurtured Hadith preservation alongside foundational advances in medicine (Ibn Sina), algebra (Al-Khwarizmi), and optics (Ibn al-Haytham)."],
		sources: ["Historical Chronicles (Ibn Khaldun, Al-Muqaddimah)"],
		lessonsBn: ["ধর্মীয় জ্ঞান ও কল্যাণকর দুনিয়াবী জ্ঞান একে অপরের পরিপূরক"]
	},
	{
		id: "scholars-four-imams",
		category: "scholars",
		titleBn: "চার মাজহাবের ইমামগণের পরিচয় ও অবদান",
		titleEn: "The Four Classical Imams of Fiqh",
		eraOrSubtitle: "Imam Abu Hanifa, Malik, Shafi'i & Ahmad",
		summaryBn: "কুরআন ও সুন্নাহর আলোকে ফিকহ শাস্ত্রকে সুশৃঙ্খল রূপদানকারী চারজন মহান ইমামের প্রতি শ্রদ্ধা।",
		summaryEn: "Imam Abu Hanifa, Imam Malik, Imam ash-Shafi'i, and Imam Ahmad ibn Hanbal preserved and systematized Islamic jurisprudence.",
		bodyBn: ["চারজন ইমামই কুরআন ও সহীহ সুন্নাহর সর্বোচ্চ অনুসরণকারী ছিলেন এবং পরস্পরের প্রতি গভীর শ্রদ্ধাশীল ছিলেন। তাঁদের প্রত্যেকেই স্পষ্ট বলেছেন: \"সহীহ হাদিস পেলে সেটাই আমার মত।\""],
		bodyEn: ["All four Imams respected one another deeply and anchored their legal reasoning in the Quran and authentic Sunnah, emphasizing evidence over blind partisanship."],
		sources: ["Siyar A'lam an-Nubala (Imam adh-Dhahabi)"],
		lessonsBn: ["ফিকহী মতভেদে পরস্পরের প্রতি শ্রদ্ধা ও সহনশীলতা বজায় রাখা"]
	},
	{
		id: "events-hijrah",
		category: "events",
		titleBn: "হিজরত ও মদিনা সনদ",
		titleEn: "The Hijrah & Charter of Madinah",
		eraOrSubtitle: "622 CE · 1 AH",
		summaryBn: "মুসলিম উম্মাহর নতুন অধ্যায়, ভ্রাতৃত্ব ও বহুধর্মীয় ন্যায়ভিত্তিক সমাজ গঠনের সূচনা।",
		summaryEn: "Marked the beginning of the Islamic calendar and established brotherhood and civic justice in Madinah.",
		bodyBn: ["মক্কা থেকে মদিনায় হিজরতের পর নবীজী ﷺ মুহাজির ও আনসারদের মাঝে ভ্রাতৃত্ব স্থাপন করেন এবং মদিনার সকল সম্প্রদায়ের নিরাপত্তা ও অধিকার নিশ্চিত করে \"মদিনা সনদ\" প্রণয়ন করেন।"],
		bodyEn: ["Upon arriving in Madinah, the Prophet ﷺ united Muhajirun and Ansar and drafted a historic charter safeguarding rights and peaceful coexistence."],
		sources: ["Sirah Ibn Hisham", "Sahih al-Bukhari"],
		lessonsBn: ["ন্যায়বিচার ও শান্তিপূর্ণ সহাবস্থান ইসলামী সমাজের ভিত্তি"]
	},
	{
		id: "akhlaq-adab",
		category: "akhlaq",
		titleBn: "আখলাক, সত্যবাদিতা ও উত্তম আচরণ",
		titleEn: "Character (Akhlaq), Honesty & Good Manners",
		eraOrSubtitle: "Core Prophetic Teaching",
		summaryBn: "কিয়ামতের দিন মুমিনের আমলনামার পাল্লায় উত্তম চরিত্রই হবে সবচেয়ে ভারী।",
		summaryEn: "Good character will weigh heaviest on the scales on the Day of Judgment.",
		bodyBn: ["রাসূলুল্লাহ ﷺ বলেছেন: \"আমি উত্তম চরিত্রের পূর্ণতা সাধনের জন্যই প্রেরিত হয়েছি।\" (মুয়াত্তা মালিক / মুসনাদে আহমদ)। পিতা-মাতার সাথে সদাচরণ, গীবত ত্যাগ, ওয়াদা রক্ষা ও প্রতিবেশীর কষ্ট না দেওয়া প্রকৃত ঈমানের পরিচয়।"],
		bodyEn: ["Respecting parents, guarding the tongue from backbiting, fulfilling promises, and caring for neighbors are central expressions of living faith."],
		sources: ["Jami' at-Tirmidhi", "Sahih al-Bukhari (Book of Adab)"],
		lessonsBn: ["ইবাদতের সৌন্দর্য প্রকাশ পায় দৈনন্দিন উত্তম আচরণে"]
	},
	{
		id: "parenting-islam",
		category: "parenting",
		titleBn: "ইসলামী প্যারেন্টিং ও সন্তানের প্রতিপালন",
		titleEn: "Islamic Parenting & Nurturing Faith",
		eraOrSubtitle: "Family & Upbringing",
		summaryBn: "ভালোবাসা, দোয়া ও ব্যক্তিগত আদর্শের মাধ্যমে সন্তানকে ঈমানদার ও মানবিক হিসেবে গড়ে তোলা।",
		summaryEn: "Raising compassionate, faithful children through mercy, supplication, and living example.",
		bodyBn: ["কুরআনে হযরত লুকমান (আ.) তাঁর সন্তানকে যে উপদেশ দিয়েছেন তা প্যারেন্টিংয়ের অনন্য নির্দেশিকা—তাওহীদ, পিতামাতার প্রতি কৃতজ্ঞতা, নামাজ কায়েম, সৎকাজের আদেশ, বিনয় ও সংযত কণ্ঠস্বর (সূরা লুকমান ৩১:১৩–১৯)।"],
		bodyEn: ["Luqman’s counsel to his son (31:13–19) remains the timeless guide: Tawhid, gratitude to parents, establishing prayer, humility, and kindness in speech."],
		sources: ["Al-Quran, Surah Luqman (31:13–19)", "Sahih al-Bukhari"],
		lessonsBn: ["শাসনের আগে ভালোবাসা ও নিজের উত্তম আচরণের মাধ্যমে শেখানো"]
	},
	{
		id: "lessons-shukr-sabr",
		category: "lessons",
		titleBn: "সবর (ধৈর্য) ও শোকর (কৃতজ্ঞতা) — মুমিনের দুই ডানা",
		titleEn: "Patience (Sabr) & Gratitude (Shukr)",
		eraOrSubtitle: "Quran & Sunnah Reflection",
		summaryBn: "মুমিনের প্রতিটি অবস্থাই কল্যাণকর—সুখে কৃতজ্ঞতা এবং কষ্টে ধৈর্য।",
		summaryEn: "Every affair of a believer holds good: gratitude in prosperity and patience in adversity.",
		bodyBn: ["সহীহ মুসলিমে বর্ণিত আছে, রাসূলুল্লাহ ﷺ বলেছেন: \"মুমিনের বিষয়টি বড়ই বিস্ময়কর! তার সব অবস্থাই কল্যাণকর। যখন তার কোনো আনন্দ আসে, সে শোকর করে—এটা তার জন্য কল্যাণকর; আর যখন কোনো বিপদ আসে, সে সবর করে—এটাও তার জন্য কল্যাণকর।\""],
		bodyEn: ["In Sahih Muslim, the Prophet ﷺ marveled at how every situation benefits the believer through gratitude in ease and patience during trials."],
		sources: ["Sahih Muslim (Book of Zuhd)"],
		lessonsBn: ["প্রতিদিন ছোট ছোট নিয়ামতের জন্যও আলহামদুলিল্লাহ বলার অভ্যাস"]
	}
];
/**
* Authorized directory linking directly to official streaming/search pages.
* Noor-e-Wahi strictly respects artist copyrights and never hosts unlicensed audio files.
*/
var GHAZAL_DIRECTORY = [
	{
		id: "g-1",
		title: "Kalarab — Iconic Bengali Islamic Ghazals & Hamd",
		artist: "Kalarab Shilpigosthi",
		groupOrLabel: "Kalarab (Bangladesh)",
		language: "Bengali",
		country: "Bangladesh",
		category: "Islamic Ghazal",
		noteBn: "বাংলাদেশের অন্যতম জনপ্রিয় ইসলামী সাংস্কৃতিক সংগঠন। অফিসিয়াল ইউটিউব চ্যানেল থেকে শুনুন।",
		officialSearchUrl: "https://www.youtube.com/results?search_query=Kalarab+official+islamic+gojol",
		platformName: "YouTube Official"
	},
	{
		id: "g-2",
		title: "Kashme Yar — Spiritual Devotional Collection",
		artist: "Kashme Yar & Ensemble",
		groupOrLabel: "Devotional Series",
		language: "Bengali",
		country: "Bangladesh / South Asia",
		category: "Islamic Ghazal",
		noteBn: "কাশমে ইয়ার-এর অনুমোদিত হামদ, নাত ও গজল শুনতে অফিসিয়াল প্ল্যাটফর্ম ব্যবহার করুন।",
		officialSearchUrl: "https://www.youtube.com/results?search_query=Kashme+Yar+islamic+ghazal+naat",
		platformName: "YouTube Official"
	},
	{
		id: "g-3",
		title: "Saimum Shilpigosthi — Classic Bengali Nasheeds",
		artist: "Saimum Shilpigosthi",
		groupOrLabel: "Saimum (Dhaka)",
		language: "Bengali",
		country: "Bangladesh",
		category: "Hamd",
		noteBn: "বাংলাদেশের ঐতিহ্যবাহী হামদ, নাত ও ইসলামী সংগীতের সমৃদ্ধ সংগ্রহ।",
		officialSearchUrl: "https://www.youtube.com/results?search_query=Saimum+Shilpigosthi+official+hamd+naat",
		platformName: "YouTube Official"
	},
	{
		id: "g-4",
		title: "Tawheed & Ramadan Classics — Abu Rayhan & Iqbal H. J.",
		artist: "Abu Rayhan / Kalarab Artists",
		groupOrLabel: "Bangladeshi Nasheed Artists",
		language: "Bengali",
		country: "Bangladesh",
		category: "Ramadan",
		noteBn: "রমজান ও ঈদ উপলক্ষে জনপ্রিয় বাংলা ইসলামী গজল ও নাশিদ।",
		officialSearchUrl: "https://www.youtube.com/results?search_query=Abu+Rayhan+official+islamic+gojol",
		platformName: "YouTube Official"
	},
	{
		id: "g-5",
		title: "Mishary Rashid Alafasy — Arabic Nasheeds (Vocal)",
		artist: "Mishary Rashid Alafasy",
		groupOrLabel: "Alafasy Official",
		language: "Arabic",
		country: "Kuwait",
		category: "Nasheed",
		noteBn: "বিশ্বখ্যাত ক্বারী মিশারি আল-আফাসির হৃদয়স্পর্শী আরবি নাশিদ ও তিলাওয়াত।",
		officialSearchUrl: "https://www.youtube.com/results?search_query=Mishary+Rashid+Alafasy+official+nasheed",
		platformName: "YouTube Official"
	},
	{
		id: "g-6",
		title: "Sami Yusuf — International Devotional Nasheeds",
		artist: "Sami Yusuf",
		groupOrLabel: "Andante Records",
		language: "English",
		country: "United Kingdom",
		category: "Nasheed",
		noteBn: "আন্তর্জাতিক মানের ইংরেজি ও আরবি আধ্যাত্মিক নাশিদ।",
		officialSearchUrl: "https://www.youtube.com/results?search_query=Sami+Yusuf+official+channel",
		platformName: "YouTube Official"
	},
	{
		id: "g-7",
		title: "Maher Zain — Ya Nabi Salam Alayka & Vocals Only",
		artist: "Maher Zain",
		groupOrLabel: "Awakening Music",
		language: "English",
		country: "Sweden / International",
		category: "Naat",
		noteBn: "নবীজী ﷺ-এর শানে ভোকাল ও জনপ্রিয় আন্তর্জাতিক নাশিদ।",
		officialSearchUrl: "https://www.youtube.com/results?search_query=Maher+Zain+vocals+only+official",
		platformName: "YouTube Official"
	},
	{
		id: "g-8",
		title: "Junaid Jamshed — Classic Urdu Naat & Hamd",
		artist: "Junaid Jamshed (Rahimahullah)",
		groupOrLabel: "Urdu Devotional Archive",
		language: "Urdu",
		country: "Pakistan",
		category: "Naat",
		noteBn: "কালজয়ী উর্দু নাত ও হামদের অফিসিয়াল সংরক্ষণ।",
		officialSearchUrl: "https://www.youtube.com/results?search_query=Junaid+Jamshed+official+naat+hamd",
		platformName: "YouTube Official"
	},
	{
		id: "g-9",
		title: "Muhammad Al Muqit — Arabic Acapella Nasheeds",
		artist: "Muhammad Al Muqit",
		groupOrLabel: "Vocal Nasheed",
		language: "Arabic",
		country: "Saudi Arabia",
		category: "Nasheed",
		noteBn: "যন্ত্রবাদ্যমুক্ত (ভোকাল) প্রশান্তিদায়ক আরবি নাশিদ।",
		officialSearchUrl: "https://www.youtube.com/results?search_query=Muhammad+Al+Muqit+official+nasheed",
		platformName: "YouTube Official"
	},
	{
		id: "g-10",
		title: "Mustafa Ceceli & Sedat Uçan — Turkish Ilahis",
		artist: "Turkish Devotional Artists",
		groupOrLabel: "Turkish Ilahi Tradition",
		language: "Turkish",
		country: "Turkey",
		category: "Hamd",
		noteBn: "তুরস্কের ঐতিহ্যবাহী ইলাহী ও আধ্যাত্মিক সংগীত।",
		officialSearchUrl: "https://www.youtube.com/results?search_query=Turkish+islamic+ilahi+official",
		platformName: "YouTube Official"
	}
];
var ISLAMIC_OCCASIONS = [
	{
		id: "muharram-ashura",
		nameBn: "আশুরা (১০ মুহাররম)",
		nameEn: "Day of Ashura (10 Muharram)",
		hijriDate: "10 Muharram",
		hijriMonth: 1,
		hijriDay: 10,
		significanceBn: "আল্লাহ তাআলা এ দিনে হযরত মূসা (আ.) ও বনী ইসরাঈলকে ফেরাউনের কবল থেকে মুক্তি দেন। রাসূলুল্লাহ ﷺ শোকরিয়া হিসেবে রোজা রাখতেন।",
		significanceEn: "Marks the deliverance of Prophet Musa (AS) and his people from Pharaoh.",
		recommendedAmalBn: "৯ ও ১০ মুহাররম (অথবা ১০ ও ১১ মুহাররম) রোজা রাখা সুন্নাহ (সহীহ মুসলিম)।"
	},
	{
		id: "ramadan-start",
		nameBn: "পবিত্র রমজানুল মুবারক",
		nameEn: "Blessed Month of Ramadan",
		hijriDate: "1 Ramadan",
		hijriMonth: 9,
		hijriDay: 1,
		significanceBn: "কুরআন নাজিলের মাস; সিয়াম, তারাবীহ, দান-সদকা ও তাকওয়া অর্জনের শ্রেষ্ঠ মৌসুম।",
		significanceEn: "The month in which the Holy Quran was revealed, obligatory for fasting.",
		recommendedAmalBn: "সিয়াম পালন, কুরআন খতম, তারাবীহ ও অধিক দান-সদকা।"
	},
	{
		id: "laylat-al-qadr",
		nameBn: "লাইলাতুল কদর (শেষ দশকের বিজোড় রাত)",
		nameEn: "Laylat al-Qadr (Night of Decree)",
		hijriDate: "21, 23, 25, 27 or 29 Ramadan",
		hijriMonth: 9,
		hijriDay: 27,
		significanceBn: "হাজার মাসের চেয়েও উত্তম রজনী (সূরা আল-কদর ৯৭:৩)।",
		significanceEn: "A night better than a thousand months (Quran 97:3).",
		recommendedAmalBn: "নফল ইবাদত, কুরআন তিলাওয়াত ও \"আল্লাহুম্মা ইন্নাকা আফুউয়্যুন...\" দোয়া।"
	},
	{
		id: "eid-fitr",
		nameBn: "ঈদুল ফিতর (১ শাওয়াল)",
		nameEn: "Eid al-Fitr",
		hijriDate: "1 Shawwal",
		hijriMonth: 10,
		hijriDay: 1,
		significanceBn: "রমজানের সিয়াম পালনের পর কৃতজ্ঞতা ও আনন্দের মহান ঈদ।",
		significanceEn: "Celebration of gratitude following the completion of Ramadan fasting.",
		recommendedAmalBn: "সদকাতুল ফিতর আদায়, গোসল, ঈদের নামাজ ও তাকবীর পাঠ।"
	},
	{
		id: "arafah",
		nameBn: "আরাফার দিন (৯ যিলহজ)",
		nameEn: "Day of Arafah (9 Dhul-Hijjah)",
		hijriDate: "9 Dhul-Hijjah",
		hijriMonth: 12,
		hijriDay: 9,
		significanceBn: "হজের প্রধান রুকন। হাজী ব্যতীত অন্যদের জন্য এ দিনের রোজা অত্যন্ত ফজিলতপূর্ণ (সহীহ মুসলিম)।",
		significanceEn: "The pinnacle day of Hajj; fasting for non-pilgrims expiates sins of the previous and coming year (Sahih Muslim).",
		recommendedAmalBn: "নফল রোজা, তাকবীরে তাশরীক, অধিক দোয়া ও তাওবা।"
	},
	{
		id: "eid-adha",
		nameBn: "ঈদুল আজহা (১০ যিলহজ)",
		nameEn: "Eid al-Adha",
		hijriDate: "10 Dhul-Hijjah",
		hijriMonth: 12,
		hijriDay: 10,
		significanceBn: "হযরত ইবরাহীম (আ.) ও হযরত ইসমাঈল (আ.)-এর আত্মত্যাগের স্মৃতিতে উদযাপিত ঈদ।",
		significanceEn: "Commemorates the devotion and sacrifice of Prophet Ibrahim (AS).",
		recommendedAmalBn: "ঈদের নামাজ, সামর্থ্যবানদের কুরবানি এবং তাকবীরে তাশরীক (৯ ফজর থেকে ১৩ আসর)।"
	}
];
// src/components/PrayerModule.tsx
function PrayerModule({ settings, onUpdateSettings }) {
	const isBn = settings.language === "bn";
	const [timings, setTimings] = import_react.useState(() => estimateOfflinePrayerTimes(settings.location.lat, settings.location.lng));
	const [hijriLabel, setHijriLabel] = import_react.useState("");
	const [gregorianLabel, setGregorianLabel] = import_react.useState("");
	const [dataSource, setDataSource] = import_react.useState("offline");
	const [loading, setLoading] = import_react.useState(false);
	const [now, setNow] = import_react.useState(/* @__PURE__ */ new Date());
	const [deviceHeading, setDeviceHeading] = import_react.useState(null);
	const [showCalendar, setShowCalendar] = import_react.useState(false);
	const [calendarRows, setCalendarRows] = import_react.useState([]);
	const [loadingCal, setLoadingCal] = import_react.useState(false);
	const [notifMsg, setNotifMsg] = import_react.useState(null);
	const qiblaBearing = calculateQiblaBearing(settings.location.lat, settings.location.lng);
	const distanceKm = calculateDistanceToKaabaKm(settings.location.lat, settings.location.lng);
	const nextPrayer = getNextPrayer(timings, now);
	import_react.useEffect(() => {
		const id = setInterval(() => setNow(/* @__PURE__ */ new Date()), 1e3);
		return () => clearInterval(id);
	}, []);
	import_react.useEffect(() => {
		let active = true;
		const fetchTimes = async () => {
			setLoading(true);
			try {
				const res = await fetch(apiUrl(`/api/prayer/timings?lat=${settings.location.lat}&lng=${settings.location.lng}&method=${settings.calcMethod}&school=${settings.asrSchool}`));
				if (!res.ok) throw new Error("Offline");
				const json = await res.json();
				if (active && json?.timings) {
					setTimings({
						Fajr: json.timings.Fajr,
						Sunrise: json.timings.Sunrise,
						Dhuhr: json.timings.Dhuhr,
						Asr: json.timings.Asr,
						Maghrib: json.timings.Maghrib,
						Isha: json.timings.Isha,
						Imsak: json.timings.Imsak
					});
					if (json.date?.hijri) {
						const h = json.date.hijri;
						setHijriLabel(`${h.day} ${h.month.en} ${h.year} AH`);
					}
					if (json.date?.readable) setGregorianLabel(json.date.readable);
					setDataSource("live");
				}
			} catch {
				if (active) {
					setTimings(estimateOfflinePrayerTimes(settings.location.lat, settings.location.lng));
					setDataSource("offline");
				}
			} finally {
				if (active) setLoading(false);
			}
		};
		fetchTimes();
		return () => {
			active = false;
		};
	}, [
		settings.location,
		settings.calcMethod,
		settings.asrSchool
	]);
	const loadMonthlyCalendar = async () => {
		setShowCalendar(true);
		if (calendarRows.length > 0) return;
		setLoadingCal(true);
		try {
			const m = (/* @__PURE__ */ new Date()).getMonth() + 1;
			const y = (/* @__PURE__ */ new Date()).getFullYear();
			const res = await fetch(apiUrl(`/api/prayer/calendar?lat=${settings.location.lat}&lng=${settings.location.lng}&method=${settings.calcMethod}&school=${settings.asrSchool}&month=${m}&year=${y}`));
			if (res.ok) {
				const rows = await res.json();
				setCalendarRows(rows);
			}
		} finally {
			setLoadingCal(false);
		}
	};
	const enableCompassSensor = async () => {
		if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) return;
		const handler = (e) => {
			const compassEvent = e;
			if (typeof compassEvent.webkitCompassHeading === "number") setDeviceHeading(compassEvent.webkitCompassHeading);
			else if (typeof e.alpha === "number") setDeviceHeading((360 - e.alpha) % 360);
		};
		const devOri = DeviceOrientationEvent;
		if (typeof devOri.requestPermission === "function") {
			if (await devOri.requestPermission() !== "granted") return;
		}
		window.addEventListener("deviceorientation", handler, true);
	};
	const handleUseGps = async () => {
		setNotifMsg(isBn ? "সঠিক নামাজের সময় ও কিবলার দিক নির্ণয়ের জন্য আপনার লোকেশন ব্যবহার করা হচ্ছে..." : "Requesting location only to calculate accurate prayer times and Qibla direction...");
		try {
			const coords = await requestCurrentCoordinates();
			onUpdateSettings({ location: {
				id: "gps",
				nameEn: `GPS (${coords.lat.toFixed(2)}, ${coords.lng.toFixed(2)})`,
				nameBn: `বর্তমান অবস্থান (${coords.lat.toFixed(2)}, ${coords.lng.toFixed(2)})`,
				country: "Detected",
				lat: coords.lat,
				lng: coords.lng,
				timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
			} });
			setCalendarRows([]);
			setNotifMsg(isBn ? "আপনার বর্তমান অবস্থান সফলভাবে আপডেট হয়েছে।" : "Location updated successfully.");
		} catch {
			setNotifMsg(isBn ? "লোকেশন অনুমতি পাওয়া যায়নি; তালিকা থেকে শহর নির্বাচন করুন।" : "Location permission denied; please select a city manually.");
		}
	};
	const toggleAzanNotifications = async () => {
		if (settings.azanNotifications) {
			await cancelPrayerNotifications();
			onUpdateSettings({ azanNotifications: false });
			setNotifMsg(isBn ? "আজান রিমাইন্ডার বন্ধ করা হয়েছে।" : "Azan reminders disabled.");
			return;
		}
		if (await enablePrayerNotificationPermission()) {
			await scheduleDailyPrayerNotifications(timings, isBn, isBn ? settings.location.nameBn : settings.location.nameEn);
			onUpdateSettings({ azanNotifications: true });
			setNotifMsg(isBn ? "দৈনিক পাঁচ ওয়াক্ত নামাজের রিমাইন্ডার চালু হয়েছে।" : "Daily prayer-time reminders scheduled.");
		} else setNotifMsg(isBn ? "নামাজের রিমাইন্ডার পাঠাতে নোটিফিকেশন অনুমতি প্রয়োজন।" : "Notification permission is required to deliver prayer reminders.");
	};
	const prayerRows = [
		{
			key: "Fajr",
			labelEn: "Fajr",
			labelBn: PRAYER_NAMES_BN.Fajr
		},
		{
			key: "Sunrise",
			labelEn: "Sunrise",
			labelBn: PRAYER_NAMES_BN.Sunrise
		},
		{
			key: "Dhuhr",
			labelEn: "Dhuhr",
			labelBn: PRAYER_NAMES_BN.Dhuhr
		},
		{
			key: "Asr",
			labelEn: "Asr",
			labelBn: PRAYER_NAMES_BN.Asr
		},
		{
			key: "Maghrib",
			labelEn: "Maghrib",
			labelBn: PRAYER_NAMES_BN.Maghrib
		},
		{
			key: "Isha",
			labelEn: "Isha",
			labelBn: PRAYER_NAMES_BN.Isha
		}
	];
	const compassNeedleRotation = deviceHeading !== null ? qiblaBearing - deviceHeading : qiblaBearing;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "relative overflow-hidden rounded-2xl bg-[#1B3B6F] text-white border border-[#B8860B]/25",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("img", {
						src: "/src/assets/images/mosque_qibla_dawn_1798038927908.jpg",
						alt: "White marble mosque arches at dawn",
						referrerPolicy: "no-referrer",
						className: "absolute inset-0 w-full h-full object-cover opacity-30"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-[#102447]/95 via-[#1B3B6F]/85 to-[#102447]/90" }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "relative p-6 md:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "text-xs text-[#E7C673] font-medium",
								children: [
									isBn ? settings.location.nameBn : settings.location.nameEn,
									hijriLabel && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "mx-2",
										"aria-hidden": "true",
										children: "·"
									}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: hijriLabel })] }),
									gregorianLabel && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "mx-2",
										"aria-hidden": "true",
										children: "·"
									}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: gregorianLabel })] })
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
								className: "mt-2 text-2xl md:text-3xl font-display font-semibold",
								children: isBn ? "নামাজের সময়সূচী ও কিবলা কম্পাস" : "Prayer Times & Qibla Compass"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-1 text-xs text-blue-200",
								children: dataSource === "live" ? "Calculated via Aladhan Prayer API" : "Showing offline astronomical estimate (connect internet for exact local sync)"
							})
						] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "md:text-right",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-xs text-[#E7C673] font-medium",
									children: isBn ? "পরবর্তী নামাজ" : "Next Prayer"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "mt-0.5 text-2xl font-bengali-serif font-semibold",
									children: [
										isBn ? nextPrayer.nameBn : nextPrayer.name,
										" · ",
										formatTime12h(nextPrayer.time)
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "font-mono-num text-xl text-white/95 mt-0.5",
									children: nextPrayer.remainingLabel
								})
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-1 md:grid-cols-4 gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E]",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							className: "text-xs font-medium text-slate-500",
							children: isBn ? "শহর / লোকেশন" : "City / Location"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
							value: settings.location.id,
							onChange: (e) => {
								const found = DEFAULT_LOCATION_PRESETS.find((l) => l.id === e.target.value);
								if (found) {
									onUpdateSettings({ location: found });
									setCalendarRows([]);
								}
							},
							className: "w-full min-h-[40px] px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900",
							children: DEFAULT_LOCATION_PRESETS.map((l) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: l.id,
								children: isBn ? `${l.nameBn} (${l.nameEn})` : `${l.nameEn}, ${l.country}`
							}, l.id))
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1 md:col-span-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							className: "text-xs font-medium text-slate-500",
							children: isBn ? "গণনা পদ্ধতি ও মাযহাব (আসর)" : "Calculation Method & Asr School"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("select", {
								value: settings.calcMethod,
								onChange: (e) => {
									onUpdateSettings({ calcMethod: Number(e.target.value) });
									setCalendarRows([]);
								},
								className: "flex-1 min-h-[40px] px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900",
								children: PRAYER_CALC_METHODS.map((m) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: m.id,
									children: m.label
								}, m.id))
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
								value: settings.asrSchool,
								onChange: (e) => {
									onUpdateSettings({ asrSchool: Number(e.target.value) });
									setCalendarRows([]);
								},
								className: "min-h-[40px] px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: 1,
									children: isBn ? "হানাফী" : "Hanafi"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: 0,
									children: isBn ? "শাফেয়ী/জামহুর" : "Shafi/Standard"
								})]
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-end gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							onClick: handleUseGps,
							className: "flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(MapPin, { className: "w-3.5 h-3.5 text-[#1B3B6F] dark:text-blue-400" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "GPS" })]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							onClick: toggleAzanNotifications,
							className: `flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap ${settings.azanNotifications ? "bg-[#1B3B6F] text-white border-[#1B3B6F]" : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"}`,
							children: [settings.azanNotifications ? /* @__PURE__ */ import_jsx_runtime.jsx(Bell, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ import_jsx_runtime.jsx(BellOff, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "আজান অ্যালার্ট" : "Azan" })]
						})]
					})
				]
			}),
			notifMsg && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "text-xs text-[#926B07] dark:text-[#D4A843] px-3",
				children: notifMsg
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between mb-4",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "text-lg font-semibold text-[#1B3B6F] dark:text-slate-100",
								children: isBn ? "আজকের নামাজের সময়সূচী" : "Today's Prayer Timetable"
							}), loading && /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-4 h-4 animate-spin text-[#B8860B]" })]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "divide-y divide-slate-100 dark:divide-slate-800",
							children: prayerRows.map((row) => {
								const isNext = nextPrayer.name === row.key;
								return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: `py-4 px-3 rounded-lg flex items-center justify-between transition-colors ${isNext ? "bg-[#FDF2F4] dark:bg-[#2B1318]" : ""}`,
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center gap-3",
										children: [row.key === "Sunrise" && /* @__PURE__ */ import_jsx_runtime.jsx(Sunrise, { className: "w-4 h-4 text-[#B8860B]" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: `text-sm font-semibold font-bengali ${isNext ? "text-[#9F1D2C] dark:text-[#E05A68]" : "text-slate-900 dark:text-slate-100"}`,
											children: [isBn ? row.labelBn : row.labelEn, isNext && /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "ml-2 text-xs font-medium",
												children: ["· ", isBn ? "পরবর্তী" : "Next"]
											})]
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-xs text-slate-500",
											children: isBn ? row.labelEn : row.labelBn
										})] })]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: `font-mono-num text-base font-semibold ${isNext ? "text-[#9F1D2C] dark:text-[#E05A68]" : "text-slate-800 dark:text-slate-200"}`,
										children: formatTime12h(timings[row.key] || "")
									})]
								}, row.key);
							})
						}),
						timings.Imsak && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "সাহরির শেষ সময় (ইমসাক আনুমানিক)" : "Sehri End (Imsak)" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "font-mono-num font-semibold",
								children: formatTime12h(timings.Imsak)
							})]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 flex flex-col items-center justify-between text-center",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "w-full flex items-center justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
								className: "text-lg font-semibold text-[#1B3B6F] dark:text-slate-100 flex items-center gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Compass, { className: "w-5 h-5 text-[#B8860B]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "কিবলা দিক" : "Qibla Compass" })]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "font-mono-num text-xs text-slate-500",
								children: [qiblaBearing.toFixed(1), "°"]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "relative my-6 w-52 h-52 flex items-center justify-center",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
								viewBox: "0 0 220 220",
								className: "w-full h-full",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
										cx: "110",
										cy: "110",
										r: "100",
										fill: "none",
										stroke: "currentColor",
										strokeWidth: "1.5",
										className: "text-slate-200 dark:text-slate-700"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
										cx: "110",
										cy: "110",
										r: "86",
										fill: "none",
										stroke: "currentColor",
										strokeWidth: "1",
										strokeDasharray: "3 5",
										className: "text-[#B8860B]/60"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("text", {
										x: "110",
										y: "28",
										textAnchor: "middle",
										className: "fill-[#1B3B6F] dark:fill-blue-300 text-[12px] font-bold",
										children: "N"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("text", {
										x: "110",
										y: "200",
										textAnchor: "middle",
										className: "fill-slate-400 text-[11px]",
										children: "S"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("text", {
										x: "197",
										y: "114",
										textAnchor: "middle",
										className: "fill-slate-400 text-[11px]",
										children: "E"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("text", {
										x: "23",
										y: "114",
										textAnchor: "middle",
										className: "fill-slate-400 text-[11px]",
										children: "W"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("g", {
										transform: `rotate(${compassNeedleRotation} 110 110)`,
										className: "transition-transform duration-300",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
												points: "110,32 101,110 119,110",
												fill: "#9F1D2C"
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
												points: "110,188 103,110 117,110",
												fill: "#CBD5E1"
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
												cx: "110",
												cy: "110",
												r: "8",
												fill: "#B8860B"
											})
										]
									})
								]
							})
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-2 w-full",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-sm font-medium text-slate-800 dark:text-slate-200",
									children: isBn ? `কাবা শরীফের দিক: উত্তর থেকে ${qiblaBearing.toFixed(1)}°` : `Kaaba Bearing: ${qiblaBearing.toFixed(1)}° clockwise from North`
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "text-xs text-slate-500 font-mono-num",
									children: [
										isBn ? "দূরত্ব:" : "Distance:",
										" ",
										distanceKm.toLocaleString(),
										" km"
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									onClick: enableCompassSensor,
									className: "mt-2 inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Navigation, { className: "w-3.5 h-3.5 text-[#1B3B6F] dark:text-blue-400" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: deviceHeading !== null ? isBn ? `সেন্সর চালু (${Math.round(deviceHeading)}°)` : `Live Sensor Active (${Math.round(deviceHeading)}°)` : isBn ? "মোবাইল কম্পাস সেন্সর চালু করুন" : "Enable Live Compass Sensor" })]
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
						className: "text-lg font-semibold text-[#1B3B6F] dark:text-slate-100 flex items-center gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Calendar, { className: "w-5 h-5 text-[#B8860B]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "মাসিক নামাজ, হিজরি ও সাহরি-ইফতার তালিকা" : "Monthly Prayer, Hijri & Sehri-Iftar Schedule" })]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-slate-500 mt-0.5",
						children: isBn ? settings.location.nameBn : settings.location.nameEn
					})] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						onClick: () => showCalendar ? setShowCalendar(false) : loadMonthlyCalendar(),
						className: "min-h-[40px] px-4 py-2 rounded-lg bg-[#1B3B6F] hover:bg-[#142C54] text-white text-xs font-semibold transition-colors whitespace-nowrap",
						children: showCalendar ? isBn ? "তালিকা বন্ধ করুন" : "Hide Schedule" : isBn ? "পূর্ণ মাস দেখুন" : "Load Monthly Schedule"
					})]
				}), showCalendar && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "mt-5 overflow-x-auto",
					children: loadingCal ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "py-8 flex items-center justify-center gap-2 text-sm text-slate-500",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-4 h-4 animate-spin" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Loading monthly schedule..." })]
					}) : calendarRows.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-slate-500 py-4",
						children: isBn ? "মাসিক তালিকা লোড করতে ইন্টারনেট সংযোগ প্রয়োজন।" : "Internet connection required to load monthly schedule."
					}) : /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
						className: "w-full text-xs text-left",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
							className: "border-b border-slate-200 dark:border-slate-700 text-slate-500",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-2.5 pr-3",
									children: "Date"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-2.5 px-2",
									children: "Hijri"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-2.5 px-2",
									children: "Fajr / Sehri"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-2.5 px-2",
									children: "Dhuhr"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-2.5 px-2",
									children: "Asr"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-2.5 px-2",
									children: "Maghrib / Iftar"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-2.5 pl-2",
									children: "Isha"
								})
							] })
						}), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
							className: "divide-y divide-slate-100 dark:divide-slate-800 font-mono-num",
							children: calendarRows.map((row, idx) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
								className: "hover:bg-slate-50 dark:hover:bg-slate-900/50",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-2.5 pr-3 font-sans font-medium",
										children: row.date.readable
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("td", {
										className: "py-2.5 px-2 font-sans text-slate-500",
										children: [
											row.date.hijri.day,
											" ",
											row.date.hijri.month.en
										]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-2.5 px-2",
										children: formatTime12h(row.timings.Fajr)
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-2.5 px-2",
										children: formatTime12h(row.timings.Dhuhr)
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-2.5 px-2",
										children: formatTime12h(row.timings.Asr)
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-2.5 px-2 text-[#9F1D2C] dark:text-[#E05A68] font-semibold",
										children: formatTime12h(row.timings.Maghrib)
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-2.5 pl-2",
										children: formatTime12h(row.timings.Isha)
									})
								]
							}, idx))
						})]
					})
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "text-lg font-semibold text-[#1B3B6F] dark:text-slate-100",
					children: isBn ? "ইসলামী বিশেষ দিবস ও হিজরি উপলক্ষ" : "Islamic Calendar & Special Days"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4",
					children: ISLAMIC_OCCASIONS.map((occ) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E]",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-xs font-mono-num text-[#926B07] dark:text-[#D4A843] font-medium",
								children: occ.hijriDate
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
								className: "mt-1 font-bengali font-semibold text-base text-slate-900 dark:text-slate-100",
								children: isBn ? occ.nameBn : occ.nameEn
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-1.5 text-sm font-bengali text-slate-600 dark:text-slate-400 leading-relaxed",
								children: isBn ? occ.significanceBn : occ.significanceEn
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs font-bengali text-[#1B3B6F] dark:text-blue-300",
								children: occ.recommendedAmalBn
							})
						]
					}, occ.id))
				})]
			})
		]
	});
}
// src/components/WorshipModule.tsx
function WorshipModule({ settings, onUpdateSettings, bookmarks, onToggleBookmark, initialSubTab = "tasbih", onStatsChange }) {
	const isBn = settings.language === "bn";
	const [subTab, setSubTab] = import_react.useState(initialSubTab);
	const [customPresets, setCustomPresets] = import_react.useState(() => storage.getTasbihCustom());
	const allPresets = import_react.useMemo(() => [...DEFAULT_TASBIH_PRESETS, ...customPresets], [customPresets]);
	const [current, setCurrent] = import_react.useState(() => storage.getTasbihCurrent());
	const [history, setHistory] = import_react.useState(() => storage.getTasbihHistory());
	const [lifetime, setLifetime] = import_react.useState(() => storage.getTasbihLifetime());
	const [isPaused, setIsPaused] = import_react.useState(false);
	const [customTargetInput, setCustomTargetInput] = import_react.useState("");
	const [showAddCustom, setShowAddCustom] = import_react.useState(false);
	const [newZikrText, setNewZikrText] = import_react.useState("");
	const [newZikrMeaning, setNewZikrMeaning] = import_react.useState("");
	const [newZikrTarget, setNewZikrTarget] = import_react.useState(33);
	const [duaCategory, setDuaCategory] = import_react.useState("all");
	const today = todayKey();
	const [completedAmal, setCompletedAmal] = import_react.useState(() => storage.getAmalForDate(today));
	import_react.useEffect(() => {
		setSubTab(initialSubTab);
	}, [initialSubTab]);
	const activePreset = allPresets.find((p) => p.id === current.presetId) || allPresets[0];
	const todayEntry = history.find((h) => h.date === today);
	const todayCount = todayEntry?.count || 0;
	const todayTargets = todayEntry?.completedTargets || 0;
	const progressPct = current.target > 0 ? Math.min(100, Math.round(current.count / current.target * 100)) : 0;
	const persistCurrent = (next) => {
		setCurrent(next);
		storage.setTasbihCurrent(next);
	};
	const handleTap = () => {
		if (isPaused) return;
		const nextCount = current.count + 1;
		const hitTarget = current.target > 0 && nextCount % current.target === 0;
		triggerTasbihHaptic(hitTarget, settings.vibrationEnabled);
		persistCurrent({
			...current,
			count: nextCount
		});
		const nextLifetime = lifetime + 1;
		setLifetime(nextLifetime);
		storage.setTasbihLifetime(nextLifetime);
		const updatedHistory = [...history];
		const idx = updatedHistory.findIndex((h) => h.date === today);
		if (idx >= 0) {
			const existing = updatedHistory[idx];
			updatedHistory[idx] = {
				...existing,
				count: existing.count + 1,
				completedTargets: existing.completedTargets + (hitTarget ? 1 : 0),
				byPreset: {
					...existing.byPreset,
					[activePreset.id]: (existing.byPreset[activePreset.id] || 0) + 1
				}
			};
		} else updatedHistory.unshift({
			date: today,
			count: 1,
			completedTargets: hitTarget ? 1 : 0,
			byPreset: { [activePreset.id]: 1 }
		});
		const trimmed = updatedHistory.slice(0, 60);
		setHistory(trimmed);
		storage.setTasbihHistory(trimmed);
		onStatsChange?.();
	};
	const handleReset = () => {
		persistCurrent({
			...current,
			count: 0
		});
	};
	const handleSelectPreset = (p) => {
		persistCurrent({
			presetId: p.id,
			count: 0,
			target: p.defaultTarget
		});
	};
	const handleAddCustomZikr = () => {
		if (!newZikrText.trim()) return;
		const preset = {
			id: `custom-${Date.now()}`,
			arabic: newZikrText.trim(),
			transliterationBn: newZikrText.trim(),
			transliterationEn: newZikrText.trim(),
			meaningBn: newZikrMeaning.trim() || "কাস্টম যিকির",
			meaningEn: newZikrMeaning.trim() || "Custom Zikr",
			defaultTarget: Math.max(1, Number(newZikrTarget) || 33),
			source: "Personal Custom Zikr",
			isCustom: true
		};
		const next = [...customPresets, preset];
		setCustomPresets(next);
		storage.setTasbihCustom(next);
		persistCurrent({
			presetId: preset.id,
			count: 0,
			target: preset.defaultTarget
		});
		setNewZikrText("");
		setNewZikrMeaning("");
		setShowAddCustom(false);
	};
	const handleDeleteCustom = (id) => {
		const next = customPresets.filter((c) => c.id !== id);
		setCustomPresets(next);
		storage.setTasbihCustom(next);
		if (current.presetId === id) persistCurrent({
			presetId: "subhanallah",
			count: 0,
			target: 33
		});
	};
	const toggleAmalTask = (taskId) => {
		const next = completedAmal.includes(taskId) ? completedAmal.filter((id) => id !== taskId) : [...completedAmal, taskId];
		setCompletedAmal(next);
		storage.setAmalForDate(today, next);
		onStatsChange?.();
	};
	const filteredDuas = AUTHENTIC_DUAS.filter((d) => duaCategory === "all" || d.category === duaCategory);
	const ringRadius = 112;
	const circumference = 2 * Math.PI * ringRadius;
	const strokeDashoffset = circumference - progressPct / 100 * circumference;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100",
					children: isBn ? "ইবাদত, দোয়া ও স্মার্ট তাসবিহ" : "Daily Worship, Dua & Tasbih"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-slate-600 dark:text-slate-400 font-bengali mt-0.5",
					children: isBn ? "সহীহ হাদিসভিত্তিক মাসনুন দোয়া, দৈনন্দিন আমল ও স্বয়ংক্রিয়ভাবে সংরক্ষিত তাসবিহ কাউন্টার।" : "Authentic Masnun Duas, daily Sunnah practices, and persistent digital Tasbih tracker."
				})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 w-fit shrink-0",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							onClick: () => setSubTab("tasbih"),
							className: `min-h-[40px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${subTab === "tasbih" ? "bg-white dark:bg-[#111B2E] text-[#1B3B6F] dark:text-blue-300 shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
							children: isBn ? "তাসবিহ কাউন্টার" : "Tasbih"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							onClick: () => setSubTab("dua"),
							className: `min-h-[40px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${subTab === "dua" ? "bg-white dark:bg-[#111B2E] text-[#1B3B6F] dark:text-blue-300 shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
							children: isBn ? "দোয়া ও যিকির" : "Dua & Azkar"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							onClick: () => setSubTab("amal"),
							className: `min-h-[40px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${subTab === "amal" ? "bg-white dark:bg-[#111B2E] text-[#1B3B6F] dark:text-blue-300 shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
							children: isBn ? "দৈনন্দিন আমল" : "Daily Amal"
						})
					]
				})]
			}),
			subTab === "tasbih" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "relative overflow-hidden rounded-2xl border border-[#B8860B]/25 bg-[#1B3B6F] text-white p-6",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("img", {
							src: "/src/assets/images/tasbih_amber_light_1798038927763.jpg",
							alt: "Amber and lapis blue tasbih prayer beads",
							referrerPolicy: "no-referrer",
							className: "absolute inset-0 w-full h-full object-cover opacity-20"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-[#102447]/95 via-[#1B3B6F]/90 to-[#102447]/92" }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "relative grid grid-cols-1 md:grid-cols-3 gap-6 items-center",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-sm font-bengali text-[#E7C673]",
									children: "আজ আপনি কতবার তাসবিহ পড়েছেন"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "mt-1 font-mono-num text-4xl font-bold text-white",
									children: todayCount.toLocaleString()
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-xs text-blue-200",
									children: isBn ? "আজকের পূর্ণ লক্ষ্য (টার্গেট)" : "Today's Completed Targets"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "mt-1 font-mono-num text-2xl font-semibold text-[#F2D68A]",
									children: todayTargets
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-xs text-blue-200",
									children: isBn ? "সর্বমোট লাইফটাইম যিকির" : "Total Lifetime Zikr Count"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "mt-1 font-mono-num text-2xl font-semibold text-white",
									children: lifetime.toLocaleString()
								})] })
							]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 sm:p-8 flex flex-col items-center text-center",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "font-arabic text-3xl sm:text-4xl text-[#1B3B6F] dark:text-[#F2D68A] leading-relaxed",
								children: activePreset.arabic
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "mt-1 text-base font-semibold font-bengali text-slate-800 dark:text-slate-100",
								children: isBn ? activePreset.transliterationBn : activePreset.transliterationEn
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "text-xs text-slate-500 font-bengali mt-0.5",
								children: [
									isBn ? activePreset.meaningBn : activePreset.meaningEn,
									" · ",
									activePreset.source
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: handleTap,
								disabled: isPaused,
								className: "relative my-7 w-64 h-64 rounded-full flex items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#B8860B]/40 active:scale-[0.97] transition-transform disabled:opacity-60 cursor-pointer",
								"aria-label": "Increment Tasbih counter",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
									viewBox: "0 0 256 256",
									className: "absolute inset-0 w-full h-full -rotate-90",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
										cx: "128",
										cy: "128",
										r: ringRadius,
										fill: "none",
										stroke: "currentColor",
										strokeWidth: "10",
										className: "text-slate-100 dark:text-slate-800"
									}), /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
										cx: "128",
										cy: "128",
										r: ringRadius,
										fill: "none",
										stroke: "#B8860B",
										strokeWidth: "10",
										strokeLinecap: "round",
										strokeDasharray: circumference,
										strokeDashoffset,
										className: "transition-[stroke-dashoffset] duration-150"
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "w-48 h-48 rounded-full bg-gradient-to-b from-[#1B3B6F] to-[#12274B] text-white flex flex-col items-center justify-center shadow-lg",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "font-mono-num text-5xl font-bold tracking-tight",
											children: current.count
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "mt-1 text-xs text-[#E7C673] font-mono-num",
											children: [
												"/ ",
												current.target,
												" (",
												progressPct,
												"%)"
											]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "mt-2 text-[11px] text-blue-200 font-bengali",
											children: isPaused ? isBn ? "বিরতি চলছে" : "Paused" : isBn ? "ট্যাপ করুন" : "Tap to count"
										})
									]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap items-center justify-center gap-2 mb-5",
								children: [[
									33,
									100,
									500,
									1e3
								].map((t) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									onClick: () => persistCurrent({
										...current,
										target: t
									}),
									className: `min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-mono-num font-semibold border transition-colors ${current.target === t ? "bg-[#B8860B] border-[#B8860B] text-white" : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"}`,
									children: t
								}, t)), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-1",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
										type: "number",
										min: 1,
										max: 1e5,
										value: customTargetInput,
										onChange: (e) => setCustomTargetInput(e.target.value),
										placeholder: isBn ? "কাস্টম" : "Custom",
										className: "w-20 min-h-[38px] px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num"
									}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										onClick: () => {
											const val = Number(customTargetInput);
											if (val > 0) {
												persistCurrent({
													...current,
													target: val
												});
												setCustomTargetInput("");
											}
										},
										className: "min-h-[38px] px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800",
										children: "Set"
									})]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap items-center justify-center gap-2.5",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										onClick: () => setIsPaused((p) => !p),
										className: "inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800",
										children: [isPaused ? /* @__PURE__ */ import_jsx_runtime.jsx(Play, { className: "w-4 h-4 text-[#1B3B6F]" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Pause, { className: "w-4 h-4 text-[#B8860B]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isPaused ? isBn ? "চালু করুন" : "Resume" : isBn ? "বিরতি" : "Pause" })]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										onClick: handleReset,
										className: "inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#9F1D2C] dark:text-[#E05A68] hover:bg-[#FDF2F4] dark:hover:bg-[#2B1318]",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(RotateCcw, { className: "w-4 h-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "রিসেট" : "Reset" })]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										onClick: () => onUpdateSettings({ vibrationEnabled: !settings.vibrationEnabled }),
										className: `inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border text-xs font-medium ${settings.vibrationEnabled ? "border-[#1B3B6F] bg-[#1B3B6F] text-white" : "border-slate-200 dark:border-slate-700"}`,
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Vibrate, { className: "w-4 h-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "ভাইব্রেশন" : "Vibrate" })]
									})
								]
							})
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "lg:col-span-5 space-y-5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between mb-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
										className: "text-sm font-semibold text-[#1B3B6F] dark:text-slate-100",
										children: isBn ? "যিকির নির্বাচন করুন" : "Select Zikr"
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										onClick: () => setShowAddCustom((v) => !v),
										className: "inline-flex items-center gap-1 text-xs font-medium text-[#B8860B] dark:text-[#D4A843] hover:underline",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "কাস্টম যিকির" : "Custom" })]
									})]
								}),
								showAddCustom && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "mb-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2.5",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											type: "text",
											value: newZikrText,
											onChange: (e) => setNewZikrText(e.target.value),
											placeholder: isBn ? "যিকির লিখুন (আরবি বা বাংলা)..." : "Zikr text (Arabic/English/Bengali)...",
											className: "w-full min-h-[38px] px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E]"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex gap-2",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
												type: "text",
												value: newZikrMeaning,
												onChange: (e) => setNewZikrMeaning(e.target.value),
												placeholder: isBn ? "অর্থ (ঐচ্ছিক)" : "Meaning (optional)",
												className: "flex-1 min-h-[38px] px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E]"
											}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
												type: "number",
												value: newZikrTarget,
												onChange: (e) => setNewZikrTarget(Number(e.target.value)),
												className: "w-20 min-h-[38px] px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] font-mono-num"
											})]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("button", {
											onClick: handleAddCustomZikr,
											className: "w-full min-h-[38px] rounded-lg bg-[#1B3B6F] text-white text-xs font-semibold",
											children: isBn ? "সংরক্ষণ করুন" : "Add Zikr"
										})
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "space-y-1.5",
									children: allPresets.map((p) => {
										const active = p.id === activePreset.id;
										return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: `flex items-center justify-between gap-2 p-3 rounded-xl border transition-colors ${active ? "border-[#B8860B] bg-[#FDF8EB] dark:bg-[#261E0C]" : "border-transparent hover:bg-slate-50 dark:hover:bg-slate-900"}`,
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
												onClick: () => handleSelectPreset(p),
												className: "flex-1 text-left min-w-0",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
													className: "font-bengali text-sm font-semibold text-slate-900 dark:text-slate-100 truncate",
													children: isBn ? p.transliterationBn : p.transliterationEn
												}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "text-xs text-slate-500 truncate",
													children: [
														p.arabic,
														" · Target ",
														p.defaultTarget
													]
												})]
											}), p.isCustom && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
												onClick: () => handleDeleteCustom(p.id),
												"aria-label": "Delete custom zikr",
												className: "p-2 text-slate-400 hover:text-[#9F1D2C]",
												children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-3.5 h-3.5" })
											})]
										}, p.id);
									})
								})
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "text-sm font-semibold text-[#1B3B6F] dark:text-slate-100 mb-3",
								children: isBn ? "দৈনিক যিকির ইতিহাস" : "Daily Zikr History"
							}), history.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-slate-500 font-bengali",
								children: isBn ? "এখনও কোনো ইতিহাস সংরক্ষিত হয়নি। গণনা শুরু করলে স্বয়ংক্রিয়ভাবে সেভ হবে।" : "History appears automatically as you begin counting."
							}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "divide-y divide-slate-100 dark:divide-slate-800 text-xs",
								children: history.slice(0, 7).map((entry) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "py-2.5 flex items-center justify-between font-mono-num",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-slate-600 dark:text-slate-400",
										children: entry.date
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "font-semibold text-slate-900 dark:text-slate-100",
											children: entry.count
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "mx-1.5 text-slate-400",
											children: "·"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "text-[#926B07] dark:text-[#D4A843]",
											children: [entry.completedTargets, " targets"]
										})
									] })]
								}, entry.date))
							})]
						})]
					})]
				})]
			}),
			subTab === "dua" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex flex-wrap gap-2",
					children: DUA_CATEGORIES.map((cat) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						onClick: () => setDuaCategory(cat.id),
						className: `min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${duaCategory === cat.id ? "bg-[#1B3B6F] text-white border-[#1B3B6F] dark:bg-blue-600 dark:border-blue-600" : "bg-white dark:bg-[#111B2E] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"}`,
						children: isBn ? cat.labelBn : cat.labelEn
					}, cat.id))
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "space-y-5",
					children: filteredDuas.map((dua) => {
						const bmId = `dua:${dua.id}`;
						const isBm = bookmarks.some((b) => b.id === bmId);
						return /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
							className: "p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] space-y-4",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-start justify-between gap-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "text-xs text-[#926B07] dark:text-[#D4A843] font-medium",
										children: dua.source
									}), /* @__PURE__ */ import_jsx_runtime.jsx("h3", {
										className: "mt-1 text-lg font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100",
										children: isBn ? dua.titleBn : dua.titleEn
									})] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										onClick: () => onToggleBookmark({
											id: bmId,
											type: "dua",
											title: isBn ? dua.titleBn : dua.titleEn,
											subtitle: dua.meaningBn.slice(0, 90),
											reference: dua.source,
											arabic: dua.arabic,
											savedAt: (/* @__PURE__ */ new Date()).toISOString()
										}),
										"aria-label": "Bookmark Dua",
										className: `min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg ${isBm ? "text-[#B8860B] bg-[#FDF8EB] dark:bg-[#261E0C]" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
										children: /* @__PURE__ */ import_jsx_runtime.jsx(Bookmark, {
											className: "w-4 h-4",
											fill: isBm ? "currentColor" : "none"
										})
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-arabic text-2xl sm:text-3xl text-right text-slate-900 dark:text-slate-50 leading-loose",
									children: dua.arabic
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "space-y-2 text-sm font-bengali",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
											className: "text-slate-600 dark:text-slate-400",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
													className: "text-slate-800 dark:text-slate-200",
													children: isBn ? "উচ্চারণ:" : "Pronunciation:"
												}),
												" ",
												dua.pronunciationBn
											]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
											className: "text-slate-800 dark:text-slate-200 text-[15px] leading-relaxed",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: isBn ? "অর্থ:" : "Meaning:" }),
												" ",
												isBn ? dua.meaningBn : dua.meaningEn
											]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
											className: "text-slate-600 dark:text-slate-400",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
													className: "text-slate-800 dark:text-slate-200",
													children: isBn ? "কখন ও কীভাবে পড়বেন:" : "When & How:"
												}),
												" ",
												isBn ? dua.whenAndHowBn : dua.whenAndHowEn
											]
										})
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "p-4 rounded-xl bg-[#FDF8EB] dark:bg-[#261E0C] border border-[#B8860B]/25",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center gap-1.5 text-xs font-semibold font-bengali text-[#926B07] dark:text-[#E7C673] mb-1",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "এই দোয়া পাঠ করলে কী হয়?" })]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-sm font-bengali text-slate-800 dark:text-slate-200 leading-relaxed",
										children: isBn ? dua.virtueQuestionAnswerBn : dua.virtueEn
									})]
								})
							]
						}, dua.id);
					})
				})]
			}),
			subTab === "amal" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 space-y-5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-lg font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100",
							children: isBn ? "আজকের দৈনন্দিন আমল তালিকা" : "Today's Sunnah & Amal Checklist"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-slate-500 mt-0.5",
							children: today
						})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "font-mono-num text-sm font-semibold text-[#926B07] dark:text-[#D4A843]",
							children: [
								completedAmal.length,
								" / ",
								DAILY_AMAL_TASKS.length
							]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden",
						children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "h-full bg-[#B8860B] transition-all duration-300",
							style: { width: `${Math.round(completedAmal.length / DAILY_AMAL_TASKS.length * 100)}%` }
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "divide-y divide-slate-100 dark:divide-slate-800",
						children: DAILY_AMAL_TASKS.map((task) => {
							const done = completedAmal.includes(task.id);
							return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								onClick: () => toggleAmalTask(task.id),
								className: "w-full py-4 flex items-center justify-between gap-3 text-left min-h-[56px]",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-3.5",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: `w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${done ? "bg-[#1B3B6F] border-[#1B3B6F] text-white" : "border-slate-300 dark:border-slate-600"}`,
										children: done && /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "w-4 h-4" })
									}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: `font-bengali text-sm sm:text-base ${done ? "line-through text-slate-400" : "text-slate-900 dark:text-slate-100"}`,
										children: isBn ? task.titleBn : task.titleEn
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-xs text-slate-500 whitespace-nowrap",
									children: isBn ? task.timeWindowBn : task.timeWindowEn
								})]
							}, task.id);
						})
					})
				]
			})
		]
	});
}
// src/data/masail.ts
var MASAIL_CATEGORIES = [
	{
		id: "all",
		bn: "সকল মাসায়েল",
		en: "All Topics"
	},
	{
		id: "wudu",
		bn: "অজু ও গোসল",
		en: "Wudu & Ghusl"
	},
	{
		id: "salah",
		bn: "নামাজ ও বিধান",
		en: "Salah & Rules"
	},
	{
		id: "fasting",
		bn: "রোজা ও রমজান",
		en: "Fasting & Ramadan"
	},
	{
		id: "zakat",
		bn: "যাকাত",
		en: "Zakat"
	},
	{
		id: "hajj",
		bn: "হজ ও উমরাহ",
		en: "Hajj & Umrah"
	},
	{
		id: "halal",
		bn: "হালাল ও হারাম",
		en: "Halal & Haram"
	},
	{
		id: "marriage",
		bn: "বিবাহ ও পরিবার",
		en: "Marriage & Family"
	},
	{
		id: "business",
		bn: "ব্যবসা ও অর্থনীতি",
		en: "Business & Finance"
	},
	{
		id: "daily",
		bn: "দৈনন্দিন জীবন",
		en: "Daily Islamic Life"
	},
	{
		id: "women",
		bn: "নারীদের প্রশ্নোত্তর",
		en: "Women's Questions"
	},
	{
		id: "children",
		bn: "শিশুদের ইসলামী শিক্ষা",
		en: "Children's Education"
	},
	{
		id: "janazah",
		bn: "জানাযা ও দাফন",
		en: "Janazah & Burial"
	},
	{
		id: "qa",
		bn: "সাধারণ প্রশ্নোত্তর",
		en: "Common Q&A"
	}
];
var MASAIL_LIBRARY = [
	{
		id: "wudu-fard",
		category: "wudu",
		questionBn: "অজুর ফরজ কয়টি ও কী কী?",
		questionEn: "What are the obligatory (Fard) acts of Wudu?",
		answerBn: "পবিত্র কুরআনের সূরা আল-মায়েদা (৫:৬) অনুযায়ী অজুর চারটি মৌলিক ফরজ হলো: (১) সম্পূর্ণ মুখমণ্ডল ধৌত করা, (২) কনুইসহ উভয় হাত ধৌত করা, (৩) মাথার অংশবিশেষ মাসাহ করা, (৪) টাখনুসহ উভয় পা ধৌত করা।",
		answerEn: "Based on Surah al-Ma'idah (5:6), the four universally agreed obligatory acts are: washing the face, washing both arms including the elbows, wiping the head, and washing both feet including the ankles.",
		source: "Al-Quran (5:6) · Classical Fiqh Consensus",
		madhhabNotesBn: "হানাফী মাযহাবে এ ৪টি ফরজ। শাফেয়ী ও হাম্বলী মাযহাবে নিয়ত ও ধারাবাহিকতা (তারতীব) ফরজের অন্তর্ভুক্ত; মালেকী মাযহাবে নিয়ত, দালক (মালিশ) ও মুওয়ালাত (ধারাবাহিক বিরতিহীনতা) অন্তর্ভুক্ত।",
		madhhabNotesEn: "Hanafi counts these 4 core acts; Shafi'i and Hanbali add intention (Niyyah) and sequence (Tartib); Maliki also requires continuity and rubbing.",
		rulingType: "Fard / Wajib"
	},
	{
		id: "ghusl-fard",
		category: "wudu",
		questionBn: "ফরজ গোসলের আবশ্যকীয় কাজ কী কী?",
		questionEn: "What are the obligatory acts of Ghusl?",
		answerBn: "সকল মাযহাবের ঐকমত্যে সারা শরীরে (চুলের গোড়াসহ) পানি পৌঁছানো ফরজ। হানাফী ও হাম্বলী মতে কুলি করা ও নাকে পানি দেওয়াও ফরজ গোসলের অংশ।",
		answerEn: "All schools agree water must reach the entire body including hair roots. Hanafi and Hanbali schools additionally treat rinsing the mouth and nose as obligatory in Ghusl.",
		source: "Al-Quran (5:6) · Sahih Muslim (Book of Purification)",
		rulingType: "Fard / Wajib"
	},
	{
		id: "salah-missed-rakat",
		category: "salah",
		questionBn: "জামাতে রুকু পেলে কি সেই রাকাত পাওয়া যায়?",
		questionEn: "If someone joins the congregation in Ruku, does that Rakat count?",
		answerBn: "অধিকাংশ ফকীহের (চার মাযহাবের জামহুর) মতে, ইমামের সাথে তাকবীর বলে রুকুতে কিছু মুহূর্ত শরিক হতে পারলে সেই রাকাত পাওয়া যায়।",
		answerEn: "According to the majority of jurists across all four classical schools, catching the Imam in Ruku with stillness counts as having caught that Rakat.",
		source: "Sunan Abu Dawood · Sahih al-Bukhari (Book of Adhan)",
		madhhabNotesBn: "ইমাম বুখারীসহ কিছু মুহাদ্দিসের মতে সূরা ফাতিহা না পেলে রাকাত হয় না; এ বিষয়ে ফিকহী মতভেদ রয়েছে।",
		rulingType: "Scholarly Discussion"
	},
	{
		id: "salah-asr-time",
		category: "salah",
		questionBn: "আসরের নামাজের ওয়াক্ত কখন শুরু হয়?",
		questionEn: "When does the Asr prayer time begin?",
		answerBn: "সূর্যের ছায়া কোনো বস্তুর মূল দৈর্ঘ্যের সমান হলে (জামহুর/শাফেয়ী/মালেকী/হাম্বলী মত) অথবা দ্বিগুণ হলে (হানাফী মাযহাবের প্রসিদ্ধ মত) আসরের ওয়াক্ত শুরু হয়। বাংলাদেশে ইসলামিক ফাউন্ডেশন ও সাধারণ মসজিদসমূহে হানাফী সময় অনুসরণ করা হয়।",
		answerEn: "Shafi'i, Maliki, and Hanbali schools mark Asr at shadow length equal to object (1x); the standard Hanafi view marks it at twice object length (2x). In Bangladesh, 2x (Hanafi) is widely followed.",
		source: "Sahih Muslim (Times of Prayer) · Classical Fiqh Manuals",
		rulingType: "Scholarly Discussion"
	},
	{
		id: "fasting-forgetful-eating",
		category: "fasting",
		questionBn: "রোজার কথা ভুলে গিয়ে কিছু খেয়ে ফেললে কি রোজা ভেঙে যায়?",
		questionEn: "Does eating or drinking forgetfully break the fast?",
		answerBn: "না, রোজা ভাঙে না। মনে পড়ার সাথে সাথে খাওয়া বন্ধ করতে হবে এবং বাকি দিন রোজা পূর্ণ করতে হবে। সহীহ হাদিসে এসেছে, \"আল্লাহই তাকে খাইয়েছেন ও পান করিয়েছেন।\"",
		answerEn: "No, the fast remains valid. Stop immediately upon remembering and complete the fast. The Prophet ﷺ said Allah fed and gave them drink.",
		source: "Sahih al-Bukhari & Sahih Muslim (Book of Fasting)",
		rulingType: "Halal / Permissible"
	},
	{
		id: "zakat-nisab",
		category: "zakat",
		questionBn: "কার ওপর যাকাত ফরজ হয়?",
		questionEn: "Who is obligated to pay Zakat?",
		answerBn: "যে প্রাপ্তবয়স্ক ও বিবেকবান মুসলিমের নিকট মৌলিক প্রয়োজন ও ঋণ বাদ দিয়ে নিসাব পরিমাণ (সাড়ে ৭ তোলা/৮৭.৪৮ গ্রাম স্বর্ণ অথবা সাড়ে ৫২ তোলা/৬১২.৩৬ গ্রাম রৌপ্য বা এর সমমূল্যের নগদ/ব্যবসায়িক সম্পদ) এক চান্দ্র বছর (হওল) পূর্ণ থাকে, তার ওপর মোট যাকাতযোগ্য সম্পদের ২.৫% যাকাত ফরজ।",
		answerEn: "Any sane adult Muslim possessing wealth above the Nisab threshold (approx. 87.48g gold or 612.36g silver equivalent, net of basic needs and due debts) for one full lunar year owes 2.5%.",
		source: "Al-Quran (9:60, 2:43) · Sunan Abu Dawood",
		madhhabNotesBn: "নগদ অর্থের ক্ষেত্রে স্বর্ণ নাকি রৌপ্যের নিসাব হিসাব হবে—বাংলাদেশের অধিকাংশ আলেম দরিদ্রের কল্যাণে রৌপ্যের নিসাব ধরার পরামর্শ দেন। ব্যক্তিগত বা বড় অঙ্কের হিসাব স্থানীয় মুফতির সাথে যাচাই করুন।",
		rulingType: "Fard / Wajib"
	},
	{
		id: "hajj-umrah",
		category: "hajj",
		questionBn: "হজ কার ওপর ফরজ হয়?",
		questionEn: "For whom is Hajj obligatory?",
		answerBn: "জীবনে একবার হজ ফরজ হয় সেই মুসলিমের ওপর, যার শারীরিক সক্ষমতা এবং যাওয়া-আসা ও পরিবারের স্বাভাবিক খরচের পর নিরাপদে হজ করার আর্থিক সামর্থ্য রয়েছে।",
		answerEn: "Hajj is obligatory once in a lifetime for every adult Muslim who is physically able and financially capable of covering travel and family maintenance safely.",
		source: "Al-Quran, Surah Ali Imran (3:97)",
		rulingType: "Fard / Wajib"
	},
	{
		id: "halal-haram-principle",
		category: "halal",
		questionBn: "ইসলামে হালাল ও হারামের মূলনীতি কী?",
		questionEn: "What is the foundational principle of Halal and Haram?",
		answerBn: "সাধারণ দৈনন্দিন বস্তু, খাদ্য ও লেনদেনে মূলনীতি হলো বৈধতা (হালাল), যতক্ষণ না কুরআন বা সহীহ সুন্নাহ দ্বারা হারাম হওয়া প্রমাণিত হয়। তবে ইবাদতের ক্ষেত্রে মূলনীতি হলো—তা কেবল শরীয়তের প্রমাণের মাধ্যমেই নির্ধারিত হবে।",
		answerEn: "In worldly matters (food, trade, habits), everything is permissible unless prohibited by Quran or Sunnah. In acts of worship, practices require authentic textual basis.",
		source: "Al-Quran (2:29, 7:32) · Classical Usul al-Fiqh",
		rulingType: "Halal / Permissible"
	},
	{
		id: "marriage-mahr",
		category: "marriage",
		questionBn: "বিবাহে মোহরানা ও সাক্ষীর বিধান কী?",
		questionEn: "What are the rulings regarding Mahr and witnesses in Nikah?",
		answerBn: "বিবাহের অন্যতম আবশ্যিক শর্ত হলো ইজাব-কবুল এবং দুজন প্রাপ্তবয়স্ক মুসলিম পুরুষ সাক্ষী (অথবা হানাফী মতে একজন পুরুষ ও দুজন নারী)। স্ত্রীর জন্য সম্মানজনক মোহরানা নির্ধারণ ও পরিশোধ করা ফরজ (সূরা আন-নিসা ৪:৪)।",
		answerEn: "Valid Nikah requires offer and acceptance before qualified witnesses. Mahr (bridal gift) is an obligatory right of the wife (Quran 4:4).",
		source: "Al-Quran (4:4) · Sahih al-Bukhari",
		madhhabNotesBn: "মেয়ের ওলীর (অভিভাবক) অনুমতি বিষয়ে শাফেয়ী, মালেকী ও হাম্বলী মাযহাব এটিকে আবশ্যিক শর্ত মনে করে; হানাফী মাযহাবে প্রাপ্তবয়স্ক নারীর সম্মতিকে প্রাধান্য দেওয়া হয় তবে ওলীর সাথে পরামর্শ উৎসাহিত করা হয়।",
		rulingType: "Fard / Wajib"
	},
	{
		id: "business-riba",
		category: "business",
		questionBn: "ইসলামে ব্যবসা ও সুদের (রিবা) মধ্যে পার্থক্য কী?",
		questionEn: "How does Islam differentiate lawful trade from interest (Riba)?",
		answerBn: "পবিত্র কুরআন স্পষ্ট ঘোষণা করেছে: \"আল্লাহ ব্যবসাকে হালাল করেছেন এবং সুদকে হারাম করেছেন।\" (সূরা আল-বাকারা ২:২৭৫)। ব্যবসায় ঝুঁকি, শ্রম ও প্রকৃত পণ্য বা সেবা বিনিময় থাকে; আর সুদে নিশ্চিত অতিরিক্ত অর্থ নেওয়া হয় কোনো প্রকৃত বিনিময় ছাড়াই।",
		answerEn: "Quran 2:275 permits trade while forbidding Riba. Lawful commerce involves real asset/service exchange and shared risk, unlike guaranteed interest on loans.",
		source: "Al-Quran (2:275–279)",
		rulingType: "Haram / Prohibited"
	},
	{
		id: "daily-salam",
		category: "daily",
		questionBn: "সালাম দেওয়ার ও জবাব দেওয়ার বিধান কী?",
		questionEn: "What is the ruling on giving and replying to Salam?",
		answerBn: "প্রথমে সালাম দেওয়া সুন্নাত, আর সালামের উত্তর দেওয়া ওয়াজিব। হাদিসে এসেছে, সালাম বিনিময়ের মাধ্যমে পারস্পরিক ভালোবাসা ও শান্তি বৃদ্ধি পায়।",
		answerEn: "Initiating Salam is a commended Sunnah, while responding to it is obligatory (Wajib/Fard Kifayah).",
		source: "Al-Quran (4:86) · Sahih Muslim",
		rulingType: "Sunnah / Mustahabb"
	},
	{
		id: "women-hayd-prayer",
		category: "women",
		questionBn: "হায়েয (মাসিক) অবস্থায় নামাজ ও রোজার বিধান কী?",
		questionEn: "What is the ruling for women on Salah and Fasting during menstruation?",
		answerBn: "হায়েয ও নিফাস অবস্থায় নামাজ ও রোজা নিষিদ্ধ (মাফ)। পবিত্র হওয়ার পর ছুটে যাওয়া নামাজের কাজা করতে হয় না, তবে রমজানের ছুটে যাওয়া ফরজ রোজা পরবর্তীতে কাজা করতে হয়। এ সময়ে যিকির, দোয়া ও ইস্তিগফার করা যাবে।",
		answerEn: "Salah and fasting are suspended during menstruation. Missed prayers do not need to be made up, while missed obligatory Ramadan fasts are made up later. Remembrance of Allah (Dhikr/Dua) remains encouraged.",
		source: "Sahih al-Bukhari & Sahih Muslim (Kitab al-Hayd)",
		rulingType: "Fard / Wajib"
	},
	{
		id: "children-education",
		category: "children",
		questionBn: "সন্তানকে কবে থেকে নামাজে অভ্যস্ত করতে হবে?",
		questionEn: "At what age should children be encouraged to pray?",
		answerBn: "হাদিসে নির্দেশিত আছে, সাত বছর বয়স হলে ভালোবাসা ও উৎসাহের মাধ্যমে সন্তানকে নামাজ শেখানো শুরু করতে হবে এবং দশ বছর বয়সে দৃঢ়ভাবে তাগিদ দিতে হবে। উত্তম চরিত্র, সত্যবাদিতা ও কুরআনের ভালোবাসা ছোটবেলা থেকেই গড়ে তোলা পিতামাতার দায়িত্ব।",
		answerEn: "Prophetic guidance recommends teaching children prayer gently starting at age seven and reinforcing consistency by age ten, alongside truthful character and love for the Quran.",
		source: "Sunan Abu Dawood (Book of Prayer)",
		rulingType: "Sunnah / Mustahabb"
	},
	{
		id: "janazah-salat",
		category: "janazah",
		questionBn: "জানাযার নামাজের বিধান ও ফরজ কাজ কী কী?",
		questionEn: "What is the ruling on Funeral Prayer (Salat al-Janazah)?",
		answerBn: "জানাযার নামাজ ফরজে কিফায়া (কিছু সংখ্যক মুসলিম আদায় করলে সবার পক্ষ থেকে আদায় হয়ে যায়)। এতে রুকু বা সিজদা নেই; চারটি তাকবীরসহ দাঁড়িয়ে মৃত ব্যক্তির জন্য ক্ষমা ও শান্তির দোয়া করা হয়।",
		answerEn: "Salat al-Janazah is a communal obligation (Fard Kifayah) performed standing with four Takbirs—no bowing or prostration—praying for Allah’s mercy upon the deceased.",
		source: "Sahih al-Bukhari & Sahih Muslim (Book of Funerals)",
		rulingType: "Fard / Wajib"
	},
	{
		id: "common-scholar-note",
		category: "qa",
		questionBn: "জটিল ফতোয়া বা ব্যক্তিগত পারিবারিক বিষয়ে কী করণীয়?",
		questionEn: "What should one do for complex personal or legal Fatwas?",
		answerBn: "তালাক, উত্তরাধিকার (ফারায়েজ), ব্যবসায়িক চুক্তি, চিকিৎসা সংক্রান্ত শর্ত বা ব্যক্তিগত জটিল বিষয়ের ক্ষেত্রে সাধারণ অ্যাপ বা ইন্টারনেটের তথ্যের ওপর নির্ভর না করে স্থানীয় বিশ্বস্ত মুফতি বা যোগ্য ইসলামী স্কলারের সরাসরি পরামর্শ নেওয়া জরুরি।",
		answerEn: "For divorce, inheritance distribution, financial contracts, medical exemptions, or sensitive rulings, always consult a qualified local scholar or recognized Darul Ifta directly.",
		source: "Al-Quran (16:43) — \"Ask the people of knowledge if you do not know.\"",
		rulingType: "Scholarly Discussion"
	}
];
// src/components/MasailModule.tsx
function MasailModule({ settings, bookmarks, onToggleBookmark }) {
	const isBn = settings.language === "bn";
	const [category, setCategory] = import_react.useState("all");
	const [query, setQuery] = import_react.useState("");
	const items = import_react.useMemo(() => {
		const q = query.trim().toLowerCase();
		return MASAIL_LIBRARY.filter((item) => {
			if (!(category === "all" || item.category === category)) return false;
			if (!q) return true;
			return item.questionBn.toLowerCase().includes(q) || item.questionEn.toLowerCase().includes(q) || item.answerBn.toLowerCase().includes(q) || item.answerEn.toLowerCase().includes(q) || item.source.toLowerCase().includes(q);
		});
	}, [category, query]);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "pb-5 border-b border-slate-200 dark:border-slate-800",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-medium text-[#926B07] dark:text-[#D4A843]",
						children: "Comparative Fiqh · Clear Source Attribution"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "mt-1 text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100",
						children: isBn ? "সম্পূর্ণ মাসায়েল ও ফিকহ লাইব্রেরি" : "Islamic Fiqh & Masail Library"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-1.5 text-sm font-bengali text-slate-600 dark:text-slate-400 max-w-2xl",
						children: isBn ? "কুরআন ও সহীহ হাদিসের দলীলসহ দৈনন্দিন ফিকহী মাসআলা। প্রযোজ্য ক্ষেত্রে চার মাযহাবের মতপার্থক্য সম্মানজনকভাবে তুলে ধরা হয়েছে।" : "Source-cited Islamic rulings covering worship, family, finance, and daily life, noting differences across recognized schools where relevant."
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "relative max-w-md",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "text",
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: isBn ? "মাসআলা খুঁজুন (যেমন: যাকাত, অজু, রোজা)..." : "Search Masail (e.g. Zakat, Wudu, Salah)...",
						className: "w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-sm"
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex flex-wrap gap-2",
					children: MASAIL_CATEGORIES.map((c) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						onClick: () => setCategory(c.id),
						className: `min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${category === c.id ? "bg-[#1B3B6F] text-white border-[#1B3B6F] dark:bg-blue-600 dark:border-blue-600" : "bg-white dark:bg-[#111B2E] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"}`,
						children: isBn ? c.bn : c.en
					}, c.id))
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-4",
				children: [items.map((item) => {
					const bmId = `masail:${item.id}`;
					const isBm = bookmarks.some((b) => b.id === bmId);
					return /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
						className: "p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] space-y-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-start justify-between gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "text-xs text-slate-500",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-[#9F1D2C] dark:text-[#E05A68] font-medium",
											children: item.rulingType
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "mx-2",
											"aria-hidden": "true",
											children: "·"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: item.source })
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
									className: "mt-1 text-lg font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100",
									children: isBn ? item.questionBn : item.questionEn
								})] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									onClick: () => onToggleBookmark({
										id: bmId,
										type: "masail",
										title: isBn ? item.questionBn : item.questionEn,
										subtitle: item.answerBn.slice(0, 100),
										reference: item.source,
										savedAt: (/* @__PURE__ */ new Date()).toISOString()
									}),
									className: `min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg ${isBm ? "text-[#B8860B] bg-[#FDF8EB] dark:bg-[#261E0C]" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
									"aria-label": "Bookmark Masail",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(Bookmark, {
										className: "w-4 h-4",
										fill: isBm ? "currentColor" : "none"
									})
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[15px] font-bengali leading-relaxed text-slate-800 dark:text-slate-200",
								children: isBn ? item.answerBn : item.answerEn
							}),
							(item.madhhabNotesBn || item.madhhabNotesEn) && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-xs sm:text-sm font-bengali text-slate-700 dark:text-slate-300",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-1.5 font-semibold text-[#1B3B6F] dark:text-blue-300 mb-1",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Scale, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "মাযহাবগত মতামত ও টীকা" : "Recognized Madhhab Differences" })]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "leading-relaxed",
									children: isBn ? item.madhhabNotesBn : item.madhhabNotesEn
								})]
							})
						]
					}, item.id);
				}), items.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "py-12 text-center text-sm text-slate-500",
					children: isBn ? "আপনার অনুসন্ধানের সাথে মিলে এমন কোনো মাসআলা পাওয়া যায়নি।" : "No rulings matched your search."
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "p-4 rounded-xl border border-[#9F1D2C]/25 bg-[#FDF2F4] dark:bg-[#2B1318] text-xs font-bengali text-[#9F1D2C] dark:text-[#F4A6AE] leading-relaxed",
				children: isBn ? "গুরুত্বপূর্ণ সতর্কতা: ব্যক্তিগত তালাক, উত্তরাধিকার (ফারায়েজ), বড় ব্যবসায়িক চুক্তি বা জটিল ফতোয়ার ক্ষেত্রে সর্বদা একজন যোগ্য স্থানীয় মুফতি বা স্বীকৃত দারুল ইফতার সাথে সরাসরি পরামর্শ করুন।" : "Note: For sensitive personal, divorce, inheritance, contract, or complex Fatwa rulings, always consult a qualified local scholar directly."
			})
		]
	});
}
// src/components/KnowledgeModule.tsx
function KnowledgeModule({ settings }) {
	const isBn = settings.language === "bn";
	const [category, setCategory] = import_react.useState("all");
	const [activeArticle, setActiveArticle] = import_react.useState(null);
	const visible = KNOWLEDGE_ARTICLES.filter((a) => category === "all" || a.category === category);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "pb-5 border-b border-slate-200 dark:border-slate-800",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-medium text-[#926B07] dark:text-[#D4A843]",
						children: "Authentic Seerah, History & Character"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "mt-1 text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100",
						children: isBn ? "ইসলামী জ্ঞান ও ইতিহাস লাইব্রেরি" : "Islamic Knowledge Library"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-1.5 text-sm font-bengali text-slate-600 dark:text-slate-400 max-w-2xl",
						children: isBn ? "নবী-রাসূলগণের জীবনী, চার খলিফা, সাহাবীগণ, ইসলামের ইতিহাস, আখলাক, প্যারেন্টিং ও কুরআন-সুন্নাহর চিরন্তন শিক্ষা।" : "Source-backed biographies of the Prophets, Rightly Guided Caliphs, Companions, scholars, history, manners, and parenting."
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "flex flex-wrap gap-2",
				children: KNOWLEDGE_CATEGORIES.map((c) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					onClick: () => setCategory(c.id),
					className: `min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${category === c.id ? "bg-[#1B3B6F] text-white border-[#1B3B6F] dark:bg-blue-600 dark:border-blue-600" : "bg-white dark:bg-[#111B2E] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"}`,
					children: isBn ? c.bn : c.en
				}, c.id))
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
				children: visible.map((art) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					onClick: () => setActiveArticle(art),
					className: "text-left p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60 transition-colors flex flex-col justify-between gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "text-xs text-[#926B07] dark:text-[#D4A843] font-medium",
							children: art.eraOrSubtitle
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "mt-2 text-lg font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100 leading-snug",
							children: isBn ? art.titleBn : art.titleEn
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-2 text-sm font-bengali text-slate-600 dark:text-slate-400 leading-relaxed",
							children: isBn ? art.summaryBn : art.summaryEn
						})
					] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex items-center justify-between",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "truncate",
							children: art.sources[0]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[#1B3B6F] dark:text-blue-400 font-semibold shrink-0 ml-2",
							children: isBn ? "পড়ুন →" : "Read →"
						})]
					})]
				}, art.id))
			}),
			activeArticle && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-6",
				onClick: () => setActiveArticle(null),
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-700 flex flex-col",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "text-xs text-[#926B07] dark:text-[#D4A843] font-medium",
							children: activeArticle.eraOrSubtitle
						}), /* @__PURE__ */ import_jsx_runtime.jsx("h3", {
							className: "mt-0.5 text-lg font-bengali-serif font-semibold text-[#1B3B6F] dark:text-slate-100",
							children: isBn ? activeArticle.titleBn : activeArticle.titleEn
						})] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							onClick: () => setActiveArticle(null),
							className: "min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800",
							"aria-label": "Close article",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "w-5 h-5" })
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "p-6 overflow-y-auto space-y-5 font-bengali",
						children: [
							(isBn ? activeArticle.bodyBn : activeArticle.bodyEn).map((para, i) => /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[15px] leading-relaxed text-slate-800 dark:text-slate-200",
								children: para
							}, i)),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "p-4 rounded-xl bg-[#FDF8EB] dark:bg-[#261E0C] border border-[#B8860B]/25 space-y-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-xs font-semibold text-[#926B07] dark:text-[#E7C673]",
									children: isBn ? "আমাদের জন্য শিক্ষা" : "Key Takeaways"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
									className: "list-disc pl-5 text-sm text-slate-800 dark:text-slate-200 space-y-1",
									children: activeArticle.lessonsBn.map((l, idx) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: l }, idx))
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-500",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(BookMarked, { className: "w-3.5 h-3.5 text-[#1B3B6F] dark:text-blue-400" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["Sources: ", activeArticle.sources.join(" · ")] })]
							})
						]
					})]
				})
			})
		]
	});
}
// src/components/GhazalModule.tsx
function GhazalModule({ settings }) {
	const isBn = settings.language === "bn";
	const [languageFilter, setLanguageFilter] = import_react.useState("All");
	const [categoryFilter, setCategoryFilter] = import_react.useState("All");
	const languages = [
		"All",
		"Bengali",
		"Arabic",
		"Urdu",
		"English",
		"Turkish"
	];
	const categories = [
		"All",
		"Islamic Ghazal",
		"Hamd",
		"Naat",
		"Nasheed",
		"Ramadan"
	];
	const list = import_react.useMemo(() => {
		return GHAZAL_DIRECTORY.filter((g) => (languageFilter === "All" || g.language === languageFilter) && (categoryFilter === "All" || g.category === categoryFilter));
	}, [languageFilter, categoryFilter]);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "pb-5 border-b border-slate-200 dark:border-slate-800",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-medium text-[#926B07] dark:text-[#D4A843]",
						children: "Authorized Official Streaming Directory"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "mt-1 text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100",
						children: isBn ? "ইসলামী গজল ও নাশিদ লাইব্রেরি" : "Islamic Ghazal & Nasheed Library"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-1.5 text-sm font-bengali text-slate-600 dark:text-slate-400 max-w-2xl",
						children: isBn ? "কলরব, কাশমে ইয়ার, সাইমুমসহ বাংলাদেশী, আরবি, উর্দু ও আন্তর্জাতিক ইসলামী গজল ও নাশিদের অনুমোদিত অফিসিয়াল লিংকসমূহ।" : "Curated directory of Bangladeshi, Arabic, Urdu, Turkish, and international devotional artists with authorized official streaming links."
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-3 text-xs font-bengali text-slate-600 dark:text-slate-400",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "w-4 h-4 text-[#1B3B6F] dark:text-blue-400 shrink-0 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "কপিরাইট ও নৈতিকতা নীতি: নূর-এ-ওহী কোনো শিল্পীর অনুমতিবিহীন অডিও ফাইল নিজ সার্ভারে সংরক্ষণ করে না। প্রতিটি আইটেম আপনাকে সরাসরি শিল্পীর অফিসিয়াল ও অনুমোদিত স্ট্রিমিং প্ল্যাটফর্মে নিয়ে যায়।" : "Copyright notice: Noor-e-Wahi never hosts unauthorized audio files. All entries link directly to official, licensed artist streaming platforms." })]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-col sm:flex-row sm:items-center gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex flex-wrap gap-1.5",
					children: languages.map((lang) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						onClick: () => setLanguageFilter(lang),
						className: `min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${languageFilter === lang ? "bg-[#1B3B6F] text-white border-[#1B3B6F]" : "bg-white dark:bg-[#111B2E] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`,
						children: lang
					}, lang))
				}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
					value: categoryFilter,
					onChange: (e) => setCategoryFilter(e.target.value),
					className: "min-h-[36px] px-3 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] w-fit",
					children: categories.map((c) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
						value: c,
						children: c === "All" ? isBn ? "সকল ক্যাটাগরি" : "All Categories" : c
					}, c))
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-4",
				children: list.map((g) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] flex flex-col justify-between gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "text-xs text-[#926B07] dark:text-[#D4A843] font-medium",
								children: [
									g.language,
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "mx-1.5",
										"aria-hidden": "true",
										children: "·"
									}),
									g.country,
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "mx-1.5",
										"aria-hidden": "true",
										children: "·"
									}),
									g.category
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Music2, { className: "w-4 h-4 text-[#1B3B6F] dark:text-blue-400 shrink-0" })]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "mt-1.5 text-base font-semibold text-slate-900 dark:text-slate-100",
							children: g.title
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-xs text-slate-500 mt-0.5",
							children: [
								g.artist,
								" · ",
								g.groupOrLabel
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-2 text-sm font-bengali text-slate-600 dark:text-slate-400 leading-relaxed",
							children: g.noteBn
						})
					] }), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
							href: g.officialSearchUrl,
							target: "_blank",
							rel: "noopener noreferrer",
							className: "inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-lg bg-[#1B3B6F] hover:bg-[#142C54] text-white text-xs font-semibold transition-colors",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? `${g.platformName}-এ শুনুন` : `Listen on ${g.platformName}` }), /* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "w-3.5 h-3.5" })]
						})
					})]
				}, g.id))
			})
		]
	});
}
// src/components/AiAssistantModule.tsx
var SAMPLE_QUESTIONS = [
	"ইসলামে সত্যবাদিতার গুরুত্ব কুরআন ও হাদিসের আলোকে বলুন।",
	"রোজার কথা ভুলে কিছু খেয়ে ফেললে কী হয়?",
	"জুমার দিনের প্রামাণ্য সুন্নাহ আমলগুলো কী কী?",
	"What is the difference between Fard and Sunnah prayers?"
];
function AiAssistantModule({ settings }) {
	const isBn = settings.language === "bn";
	const [messages, setMessages] = import_react.useState([]);
	const [input, setInput] = import_react.useState("");
	const [loading, setLoading] = import_react.useState(false);
	const askQuestion = async (questionText) => {
		const q = (questionText ?? input).trim();
		if (!q || loading) return;
		setInput("");
		const userMsg = {
			id: `u-${Date.now()}`,
			role: "user",
			text: q,
			timestamp: (/* @__PURE__ */ new Date()).toISOString()
		};
		const nextHistory = [...messages, userMsg];
		setMessages(nextHistory);
		setLoading(true);
		try {
			const res = await fetch(apiUrl("/api/ai/ask"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					question: q,
					language: settings.language,
					history: nextHistory.slice(-6).map((m) => ({
						role: m.role,
						text: m.answer?.summary || m.text
					}))
				})
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Unable to get an answer right now.");
			const answer = data;
			setMessages((prev) => [...prev, {
				id: `a-${Date.now()}`,
				role: "assistant",
				text: answer.summary,
				answer,
				timestamp: (/* @__PURE__ */ new Date()).toISOString()
			}]);
		} catch (err) {
			setMessages((prev) => [...prev, {
				id: `e-${Date.now()}`,
				role: "assistant",
				text: "",
				error: err instanceof Error ? err.message : "Network error. Please try again.",
				timestamp: (/* @__PURE__ */ new Date()).toISOString()
			}]);
		} finally {
			setLoading(false);
		}
	};
	const certaintyColor = (level) => {
		if (level === "Established Consensus") return "text-[#1B3B6F] dark:text-blue-300";
		if (level === "Scholarly Difference") return "text-[#926B07] dark:text-[#E7C673]";
		return "text-[#9F1D2C] dark:text-[#E05A68]";
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-5 flex flex-col max-w-4xl mx-auto",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "pb-4 border-b border-slate-200 dark:border-slate-800",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-medium text-[#926B07] dark:text-[#D4A843]",
						children: "Evidence-Based Research Assistant · Bengali, Arabic & English"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "mt-1 text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100",
						children: isBn ? "ইসলামী প্রশ্নোত্তর সহকারী" : "Islamic AI Question & Answer"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-1.5 text-sm font-bengali text-slate-600 dark:text-slate-400",
						children: isBn ? "বাংলা, আরবি বা ইংরেজিতে প্রশ্ন করুন। উত্তরগুলো কুরআন, সহীহ হাদিস ও প্রতিষ্ঠিত ফিকহী উৎসের ভিত্তিতে প্রদত্ত; জটিল ফতোয়ার জন্য সর্বদা যোগ্য আলেমের পরামর্শ নিন।" : "Ask in Bengali, Arabic, or English. Answers distinguish consensus, scholarly differences, and items needing verification—never fabricating religious rulings."
					})
				]
			}),
			messages.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 space-y-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "w-10 h-10 rounded-xl bg-[#FDF8EB] dark:bg-[#261E0C] flex items-center justify-center text-[#B8860B] shrink-0",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "w-5 h-5" })
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-base font-bengali font-semibold text-slate-900 dark:text-slate-100",
						children: isBn ? "নির্ভরযোগ্যতা ও সতর্কতার নীতিমালা" : "Accuracy & Reliability Commitment"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-bengali text-slate-600 dark:text-slate-400 leading-relaxed mt-1",
						children: isBn ? "এই সহকারী কোনো মনগড়া আয়াত, হাদিস বা জাল রেফারেন্স তৈরি করে না। কোনো হাদিস নম্বর নিশ্চিত না হলে তা স্পষ্টভাবে জানিয়ে দেয়। এটি ব্যক্তিগত ফতোয়ার বিকল্প নয়।" : "This assistant avoids fabricating verses, Hadiths, or exact numbers, clearly flags uncertainties, and recommends qualified scholars for personal Fatwas."
					})] })]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
					children: SAMPLE_QUESTIONS.map((q) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						onClick: () => askQuestion(q),
						className: "text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#B8860B]/60 hover:bg-slate-50 dark:hover:bg-slate-900 text-xs sm:text-sm font-bengali text-slate-700 dark:text-slate-300 transition-colors",
						children: q
					}, q))
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-5",
				children: [messages.map((m) => /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: m.role === "user" ? "flex justify-end" : "flex justify-start",
					children: m.role === "user" ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "max-w-xl px-5 py-3 rounded-2xl bg-[#1B3B6F] text-white text-sm font-bengali leading-relaxed",
						children: m.text
					}) : m.error ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "max-w-2xl p-4 rounded-xl border border-[#9F1D2C]/30 bg-[#FDF2F4] dark:bg-[#2B1318] text-sm text-[#9F1D2C] dark:text-[#F4A6AE] flex items-start gap-2.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: m.error })]
					}) : m.answer ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "w-full max-w-3xl p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] space-y-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-2 text-xs font-medium",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "w-4 h-4 text-[#B8860B]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: certaintyColor(m.answer.certaintyLevel),
									children: m.answer.certaintyLevel
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-base font-bengali font-semibold text-slate-900 dark:text-slate-100 leading-relaxed",
								children: m.answer.summary
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm font-bengali text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line",
								children: m.answer.detailedExplanation
							}),
							m.answer.references?.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "text-xs font-semibold text-[#1B3B6F] dark:text-blue-300 flex items-center gap-1.5",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(BookOpen, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "সূত্র ও দলীলসমূহ" : "Cited Sources & Notes" })]
								}), m.answer.references.map((ref, idx) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-xs font-bengali space-y-1",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "text-slate-500",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
												className: "text-slate-800 dark:text-slate-200",
												children: ref.type
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "mx-1.5",
												"aria-hidden": "true",
												children: "·"
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: ref.source }),
											/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "mx-1.5",
												"aria-hidden": "true",
												children: "·"
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "text-[#926B07] dark:text-[#D4A843]",
												children: ref.grading
											})
										]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-slate-700 dark:text-slate-300 leading-relaxed",
										children: ref.excerpt
									})]
								}, idx))]
							}),
							m.answer.madhhabDifferences && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "text-xs font-bengali text-slate-600 dark:text-slate-400 p-3 rounded-xl bg-slate-50 dark:bg-slate-900",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
										className: "text-slate-800 dark:text-slate-200",
										children: isBn ? "মাযহাবগত মতভেদ:" : "Scholarly Differences:"
									}),
									" ",
									m.answer.madhhabDifferences
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "p-3 rounded-xl bg-[#FDF8EB] dark:bg-[#261E0C] text-xs font-bengali text-[#926B07] dark:text-[#E7C673]",
								children: m.answer.scholarNote
							})
						]
					}) : null
				}, m.id)), loading && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] flex items-center gap-3 text-sm text-slate-500",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-5 h-5 animate-spin text-[#B8860B]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "font-bengali",
						children: isBn ? "প্রামাণ্য সূত্র যাচাই করে উত্তর প্রস্তুত করা হচ্ছে..." : "Researching reliable sources..."
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				onSubmit: (e) => {
					e.preventDefault();
					askQuestion();
				},
				className: "sticky bottom-20 lg:bottom-4 p-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-[#111B2E]/95 backdrop-blur-md shadow-lg flex items-center gap-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
					type: "text",
					value: input,
					onChange: (e) => setInput(e.target.value),
					placeholder: isBn ? "আপনার ইসলামী প্রশ্ন লিখুন (বাংলা, আরবি বা ইংরেজিতে)..." : "Ask an Islamic question in Bengali, Arabic, or English...",
					className: "flex-1 min-h-[44px] px-4 py-2 bg-transparent text-sm font-bengali focus:outline-none text-slate-900 dark:text-slate-100"
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "submit",
					disabled: loading || input.trim().length < 3,
					className: "min-h-[44px] px-5 rounded-xl bg-[#1B3B6F] hover:bg-[#142C54] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Send, { className: "w-4 h-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "hidden sm:inline",
						children: isBn ? "জিজ্ঞাসা করুন" : "Ask"
					})]
				})]
			})
		]
	});
}
// src/components/SearchModule.tsx
function SearchModule({ settings, onNavigate }) {
	const isBn = settings.language === "bn";
	const [query, setQuery] = import_react.useState("");
	const [submitted, setSubmitted] = import_react.useState("");
	const [quranMatches, setQuranMatches] = import_react.useState([]);
	const [searchingQuran, setSearchingQuran] = import_react.useState(false);
	const runSearch = async (e) => {
		e?.preventDefault();
		const q = query.trim();
		if (q.length < 2) return;
		setSubmitted(q);
		setSearchingQuran(true);
		try {
			const res = await fetch(apiUrl(`/api/quran/search?q=${encodeURIComponent(q)}`));
			if (res.ok) {
				const data = await res.json();
				setQuranMatches(data.matches || []);
			} else setQuranMatches([]);
		} catch {
			setQuranMatches([]);
		} finally {
			setSearchingQuran(false);
		}
	};
	const qLower = submitted.toLowerCase();
	const matchingDuas = submitted ? AUTHENTIC_DUAS.filter((d) => d.titleBn.toLowerCase().includes(qLower) || d.titleEn.toLowerCase().includes(qLower) || d.meaningBn.toLowerCase().includes(qLower) || d.meaningEn.toLowerCase().includes(qLower)) : [];
	const matchingMasail = submitted ? MASAIL_LIBRARY.filter((m) => m.questionBn.toLowerCase().includes(qLower) || m.questionEn.toLowerCase().includes(qLower) || m.answerBn.toLowerCase().includes(qLower) || m.answerEn.toLowerCase().includes(qLower)) : [];
	const matchingArticles = submitted ? KNOWLEDGE_ARTICLES.filter((a) => a.titleBn.toLowerCase().includes(qLower) || a.titleEn.toLowerCase().includes(qLower) || a.summaryBn.toLowerCase().includes(qLower) || a.summaryEn.toLowerCase().includes(qLower)) : [];
	const matchingGhazals = submitted ? GHAZAL_DIRECTORY.filter((g) => g.title.toLowerCase().includes(qLower) || g.artist.toLowerCase().includes(qLower) || g.language.toLowerCase().includes(qLower)) : [];
	const matchingZikr = submitted ? DEFAULT_TASBIH_PRESETS.filter((z) => z.transliterationBn.toLowerCase().includes(qLower) || z.transliterationEn.toLowerCase().includes(qLower) || z.meaningBn.toLowerCase().includes(qLower)) : [];
	const matchingSurahNames = submitted ? Object.entries(BENGALI_SURAH_NAMES).filter(([, name]) => name.toLowerCase().includes(qLower)).slice(0, 8) : [];
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6 max-w-4xl mx-auto",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "pb-4 border-b border-slate-200 dark:border-slate-800",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100",
					children: isBn ? "সর্বজনীন অনুসন্ধান" : "Universal Islamic Search"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-sm font-bengali text-slate-600 dark:text-slate-400",
					children: isBn ? "কুরআনের আয়াত, সূরা, দোয়া, মাসায়েল, নবীদের জীবনী, যিকির ও ইসলামী গজল একসাথে খুঁজুন।" : "Search across Quran verses, Surahs, Duas, Masail, Prophets’ stories, Zikr, and Ghazal directory."
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				onSubmit: runSearch,
				className: "flex gap-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "relative flex-1",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "text",
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: isBn ? "যেমন: ধৈর্য, রোজা, যাকাত, ইস্তিগফার, mercy, Kalarab..." : "Try: patience, zakat, forgiveness, Ibrahim, Kalarab...",
						className: "w-full min-h-[46px] pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-sm font-bengali focus:outline-none focus:ring-2 focus:ring-[#1B3B6F]/30"
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "submit",
					className: "min-h-[46px] px-6 rounded-xl bg-[#1B3B6F] hover:bg-[#142C54] text-white text-sm font-semibold transition-colors whitespace-nowrap",
					children: isBn ? "খুঁজুন" : "Search"
				})]
			}),
			!submitted && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "flex flex-wrap gap-2",
				children: [
					"ধৈর্য",
					"যাকাত",
					"রোজা",
					"ক্ষমা",
					"mercy",
					"Ibrahim",
					"Kalarab"
				].map((term) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					onClick: () => {
						setQuery(term);
						setSubmitted(term);
						setSearchingQuran(true);
						fetch(apiUrl(`/api/quran/search?q=${encodeURIComponent(term)}`)).then((r) => r.ok ? r.json() : { matches: [] }).then((d) => setQuranMatches(d.matches || [])).catch(() => setQuranMatches([])).finally(() => setSearchingQuran(false));
					},
					className: "min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-xs hover:border-[#B8860B]",
					children: term
				}, term))
			}),
			submitted && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
								className: "text-sm font-semibold text-[#1B3B6F] dark:text-blue-300 flex items-center gap-2",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx(BookOpen, { className: "w-4 h-4 text-[#B8860B]" }),
									/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "পবিত্র কুরআন" : "Holy Quran" }),
									searchingQuran && /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" })
								]
							}),
							matchingSurahNames.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "flex flex-wrap gap-2",
								children: matchingSurahNames.map(([num, bn]) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									onClick: () => onNavigate("quran", { surah: Number(num) }),
									className: "px-3 py-2 rounded-lg border border-[#B8860B]/35 bg-[#FDF8EB] dark:bg-[#261E0C] text-xs font-bengali font-semibold text-[#926B07] dark:text-[#E7C673]",
									children: [
										num,
										". ",
										bn
									]
								}, num))
							}),
							quranMatches.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "space-y-2.5",
								children: quranMatches.slice(0, 12).map((m) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									onClick: () => onNavigate("quran", { surah: m.surah.number }),
									className: "w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "text-xs font-mono-num text-[#926B07] dark:text-[#D4A843]",
										children: [
											"Surah ",
											m.surah.englishName,
											" (",
											m.surah.number,
											":",
											m.numberInSurah,
											")"
										]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "mt-1 text-sm font-bengali text-slate-800 dark:text-slate-200",
										children: m.text
									})]
								}, m.number))
							}) : !searchingQuran && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-slate-500",
								children: isBn ? "কুরআনের আয়াতে সরাসরি মিল পাওয়া যায়নি।" : "No direct Quran verse matches found."
							})
						]
					}),
					matchingDuas.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "space-y-2.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
							className: "text-sm font-semibold text-[#1B3B6F] dark:text-blue-300 flex items-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "w-4 h-4 text-[#B8860B]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "দোয়া ও যিকির" : "Duas & Azkar" })]
						}), matchingDuas.map((d) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							onClick: () => onNavigate("worship", { subTab: "dua" }),
							className: "w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-xs text-slate-500",
								children: d.source
							}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-sm font-semibold font-bengali text-slate-900 dark:text-slate-100 mt-0.5",
								children: isBn ? d.titleBn : d.titleEn
							})]
						}, d.id))]
					}),
					matchingMasail.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "space-y-2.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
							className: "text-sm font-semibold text-[#1B3B6F] dark:text-blue-300 flex items-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Scale, { className: "w-4 h-4 text-[#9F1D2C]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "মাসায়েল ও ফিকহ" : "Fiqh & Masail" })]
						}), matchingMasail.map((m) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							onClick: () => onNavigate("masail"),
							className: "w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-xs text-slate-500",
								children: m.source
							}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-sm font-semibold font-bengali text-slate-900 dark:text-slate-100 mt-0.5",
								children: isBn ? m.questionBn : m.questionEn
							})]
						}, m.id))]
					}),
					matchingArticles.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "space-y-2.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-sm font-semibold text-[#1B3B6F] dark:text-blue-300",
							children: isBn ? "ইসলামী জ্ঞান ও জীবনী" : "Knowledge Library"
						}), matchingArticles.map((a) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							onClick: () => onNavigate("library"),
							className: "w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-xs text-[#926B07] dark:text-[#D4A843]",
								children: a.eraOrSubtitle
							}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-sm font-semibold font-bengali text-slate-900 dark:text-slate-100 mt-0.5",
								children: isBn ? a.titleBn : a.titleEn
							})]
						}, a.id))]
					}),
					(matchingGhazals.length > 0 || matchingZikr.length > 0) && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "space-y-2.5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
								className: "text-sm font-semibold text-[#1B3B6F] dark:text-blue-300 flex items-center gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Music2, { className: "w-4 h-4 text-[#B8860B]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "গজল, নাশিদ ও যিকির" : "Ghazals & Zikr" })]
							}),
							matchingGhazals.map((g) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								onClick: () => onNavigate("ghazals"),
								className: "w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-sm font-semibold text-slate-900 dark:text-slate-100",
									children: g.title
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "text-xs text-slate-500",
									children: [
										g.artist,
										" · ",
										g.language
									]
								})]
							}, g.id)),
							matchingZikr.map((z) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								onClick: () => onNavigate("worship", { subTab: "tasbih" }),
								className: "w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] hover:border-[#B8860B]/60",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "text-sm font-semibold font-bengali text-slate-900 dark:text-slate-100",
									children: [
										z.transliterationBn,
										" · ",
										z.arabic
									]
								})
							}, z.id))
						]
					})
				]
			})
		]
	});
}
// src/components/SettingsBackupModule.tsx
function SettingsBackupModule({ settings, onUpdateSettings, onDataRestored }) {
	const isBn = settings.language === "bn";
	const [offlineItems, setOfflineItems] = import_react.useState([]);
	const [backupMsg, setBackupMsg] = import_react.useState(null);
	const fileRef = import_react.useRef(null);
	const loadMeta = async () => {
		const meta = await offlineDb.listMeta();
		setOfflineItems(meta);
	};
	import_react.useEffect(() => {
		loadMeta();
	}, []);
	const totalKb = Math.round(offlineItems.reduce((acc, i) => acc + i.sizeBytes, 0) / 1024);
	const handleExport = () => {
		const json = storage.exportAllBackup();
		const blob = new Blob([json], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `noor-e-wahi-backup-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
		a.click();
		URL.revokeObjectURL(url);
		setBackupMsg({
			ok: true,
			text: isBn ? "আপনার সমস্ত অগ্রগতি ও বুকমার্ক ব্যাকআপ ফাইল হিসেবে ডাউনলোড হয়েছে।" : "Backup file downloaded successfully."
		});
	};
	const handleImport = (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => {
			const result = storage.importBackup(String(reader.result || ""));
			setBackupMsg({
				ok: result.ok,
				text: result.message
			});
			if (result.ok) onDataRestored();
		};
		reader.readAsText(file);
		e.target.value = "";
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6 max-w-4xl mx-auto",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "pb-4 border-b border-slate-200 dark:border-slate-800",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-2xl md:text-3xl font-display font-semibold text-[#1B3B6F] dark:text-slate-100",
					children: isBn ? "সেটিংস, অফলাইন ও ব্যাকআপ" : "Settings, Offline & Backup"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-sm font-bengali text-slate-600 dark:text-slate-400",
					children: isBn ? "থিম, ভাষা, অফলাইনে সংরক্ষিত কুরআন/হাদিস পরিচালনা এবং ডেটা ব্যাকআপ ও পুনরুদ্ধার।" : "Manage theme, language, offline Quran/Hadith downloads, and portable JSON backup/recovery."
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 space-y-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "text-base font-semibold text-[#1B3B6F] dark:text-slate-100",
					children: isBn ? "থিম ও ভাষা পছন্দ" : "Display & Language"
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-sm font-medium",
								children: isBn ? "ডার্ক / লাইট মোড" : "Appearance"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								onClick: () => onUpdateSettings({ theme: settings.theme === "dark" ? "light" : "dark" }),
								className: "inline-flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-xs font-semibold",
								children: settings.theme === "dark" ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sun, { className: "w-4 h-4 text-[#D4A843]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Light" })] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Moon, { className: "w-4 h-4 text-[#1B3B6F]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Dark" })] })
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-sm font-medium",
								children: isBn ? "অ্যাপের ভাষা" : "App Language"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "inline-flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									onClick: () => onUpdateSettings({ language: "bn" }),
									className: `px-3 py-1 rounded-md text-xs font-semibold ${isBn ? "bg-white dark:bg-[#111B2E] text-[#1B3B6F] dark:text-blue-300" : "text-slate-500"}`,
									children: "বাংলা"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									onClick: () => onUpdateSettings({ language: "en" }),
									className: `px-3 py-1 rounded-md text-xs font-semibold ${!isBn ? "bg-white dark:bg-[#111B2E] text-[#1B3B6F] dark:text-blue-300" : "text-slate-500"}`,
									children: "EN"
								})]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm cursor-pointer",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "ইংরেজি অনুবাদ দেখান" : "Show English Quran Translation" }), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "checkbox",
								checked: settings.showEnglishTranslation,
								onChange: (e) => onUpdateSettings({ showEnglishTranslation: e.target.checked })
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm cursor-pointer",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "তাসবিহ ভাইব্রেশন" : "Tasbih Vibration Feedback" }), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "checkbox",
								checked: settings.vibrationEnabled,
								onChange: (e) => onUpdateSettings({ vibrationEnabled: e.target.checked })
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-base font-semibold text-[#1B3B6F] dark:text-slate-100",
						children: isBn ? "ব্যাকআপ ও পুনরুদ্ধার (Backup & Recovery)" : "Backup & Recovery"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-bengali text-slate-600 dark:text-slate-400",
						children: isBn ? "আপনার সমস্ত বুকমার্ক, তাসবিহ ইতিহাস, কুরআন পড়ার অগ্রগতি ও দৈনন্দিন আমল এই ডিভাইসে নিরাপদে সংরক্ষিত থাকে। ক্লাউড সিঙ্ক ছাড়াও যেকোনো সময় JSON ব্যাকআপ ফাইল ডাউনলোড ও রিস্টোর করতে পারেন।" : "All bookmarks, Tasbih history, Quran progress, and Daily Amal records are persisted locally on this device. Export a JSON backup anytime to move across devices."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap gap-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								onClick: handleExport,
								className: "inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#1B3B6F] hover:bg-[#142C54] text-white text-xs font-semibold",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Download, { className: "w-4 h-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "ব্যাকআপ ডাউনলোড (JSON)" : "Export Backup JSON" })]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								onClick: () => fileRef.current?.click(),
								className: "inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Upload, { className: "w-4 h-4 text-[#B8860B]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "ব্যাকআপ পুনরুদ্ধার করুন" : "Restore from Backup" })]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								ref: fileRef,
								type: "file",
								accept: "application/json",
								onChange: handleImport,
								className: "hidden"
							})
						]
					}),
					backupMsg && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: `text-xs flex items-center gap-2 ${backupMsg.ok ? "text-emerald-700 dark:text-emerald-400" : "text-[#9F1D2C] dark:text-[#F4A6AE]"}`,
						children: [backupMsg.ok ? /* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "w-4 h-4" }) : /* @__PURE__ */ import_jsx_runtime.jsx(CircleAlert, { className: "w-4 h-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: backupMsg.text })]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] p-6 space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
							className: "text-base font-semibold text-[#1B3B6F] dark:text-slate-100 flex items-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Database, { className: "w-4 h-4 text-[#B8860B]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "অফলাইন সংরক্ষিত কন্টেন্ট" : "Offline Cached Library" })]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "text-xs font-mono-num text-slate-500",
							children: [
								offlineItems.length,
								" items · ",
								totalKb.toLocaleString(),
								" KB"
							]
						})]
					}),
					offlineItems.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-bengali text-slate-500",
						children: isBn ? "কোনো সূরা বা হাদিস অধ্যায় এখনও অফলাইনে সেভ করা হয়নি। কুরআন বা হাদিস পড়ার সময় \"অফলাইন সেভ\" বাটনে ট্যাপ করুন।" : "No Surahs or Hadith chapters saved offline yet. Tap \"Save Offline\" inside any Surah or Hadith chapter."
					}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "divide-y divide-slate-100 dark:divide-slate-800",
						children: offlineItems.map((item) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "py-3 flex items-center justify-between gap-3 text-xs",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "font-medium text-slate-900 dark:text-slate-100",
								children: item.label
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "text-slate-500 font-mono-num",
								children: [
									item.category,
									" · ",
									Math.round(item.sizeBytes / 1024),
									" KB"
								]
							})] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								onClick: async () => {
									await offlineDb.remove(item.key);
									loadMeta();
								},
								className: "p-2 text-slate-400 hover:text-[#9F1D2C]",
								"aria-label": "Remove offline item",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-4 h-4" })
							})]
						}, item.key))
					}),
					offlineItems.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						onClick: async () => {
							await offlineDb.clearAll();
							loadMeta();
						},
						className: "text-xs text-[#9F1D2C] dark:text-[#E05A68] hover:underline",
						children: isBn ? "সমস্ত অফলাইন ক্যাশ মুছুন" : "Clear all offline cache"
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs font-bengali text-slate-600 dark:text-slate-400 leading-relaxed",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Info, { className: "w-4 h-4 text-[#1B3B6F] dark:text-blue-400" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "প্রামাণ্য ডেটাবেস ও এপিআই তথ্য" : "Data Sources & Transparency" })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "• Holy Quran (114 Surahs, 30 Juz, 6,236 verses & audio): AlQuran Cloud Open API (free, no key required)." }),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "• Word-by-Word Bengali & Tafsir: Quran.com Public API v4 (free)." }),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "• Six Major Hadith Collections (Kutub al-Sittah): fawazahmed0/hadith-api Open Editions (free CDN)." }),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "• Prayer Times, Hijri Date & Qibla: Aladhan API (free) with built-in offline astronomical fallback." }),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "• AI Islamic Q&A: Server-side Gemini API (requires GEMINI_API_KEY configured in Secrets panel)." }),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "• Islamic Ghazals & Nasheeds: Authorized links to official artist platforms to respect copyright." }),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "• Cloud Sync: Firebase setup was declined; progress persists locally via localStorage & IndexedDB with full JSON backup/restore." })
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "p-6 rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs font-bengali text-slate-600 dark:text-slate-400 leading-relaxed",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "text-sm font-semibold text-[#1B3B6F] dark:text-slate-100 flex items-center gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "w-4 h-4 text-[#B8860B]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "গোপনীয়তা নীতি (Privacy Policy)" : "Privacy Policy" })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: isBn ? "নূর-এ-ওহী আপনার ব্যক্তিগত গোপনীয়তাকে সর্বোচ্চ সম্মান করে। কোনো বিজ্ঞাপন ট্র্যাকার ব্যবহার করা হয় না এবং আপনার বুকমার্ক, তাসবিহ ইতিহাস ও পড়ার অগ্রগতি শুধুমাত্র আপনার ডিভাইসেই সংরক্ষিত থাকে।" : "Noor-e-Wahi respects your privacy. No advertising trackers are used, and your bookmarks, Tasbih history, and reading progress stay locally on your device." }),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: isBn ? "লোকেশন (ঐচ্ছিক): কেবল আপনি GPS বাটনে ক্লিক করলে সঠিক নামাজের সময় ও কিবলা নির্ণয়ের জন্য ব্যবহৃত হয়। নোটিফিকেশন (ঐচ্ছিক): কেবল আজান রিমাইন্ডার চালু করলে ব্যবহৃত হয়। এআই প্রশ্নোত্তর: আপনার প্রশ্ন নিরাপদ HTTPS সংযোগের মাধ্যমে আমাদের সার্ভারে পাঠানো হয়।" : "Location (optional): requested only when you tap GPS to compute prayer times and Qibla direction. Notifications (optional): requested only when you enable Azan reminders. AI Q&A: questions are sent securely over HTTPS to our server endpoint so no private keys are stored on your device." })
				]
			})
		]
	});
}
// src/App.tsx
function App() {
	const [settings, setSettings] = import_react.useState(() => storage.getSettings());
	const [activeTab, setActiveTab] = import_react.useState("dashboard");
	const [quranJumpSurah, setQuranJumpSurah] = import_react.useState(null);
	const [worshipSubTab, setWorshipSubTab] = import_react.useState("tasbih");
	const [bookmarks, setBookmarks] = import_react.useState(() => storage.getBookmarks());
	const [progress, setProgress] = import_react.useState(() => storage.getProgress());
	const [statsTick, setStatsTick] = import_react.useState(0);
	const isOnline = useNetworkStatus();
	const isBn = settings.language === "bn";
	import_react.useEffect(() => {
		const root = document.documentElement;
		if (settings.theme === "dark") root.classList.add("dark");
		else root.classList.remove("dark");
		syncStatusBar(settings.theme);
	}, [settings.theme]);
	import_react.useEffect(() => {
		hideSplashScreenSafely();
		return registerAndroidLifecycle({
			onBackButton: () => {
				if (activeTab !== "dashboard") {
					setActiveTab("dashboard");
					return true;
				}
				return false;
			},
			onResume: () => setStatsTick((t) => t + 1)
		});
	}, [activeTab]);
	const updateSettings = (patch) => {
		setSettings((prev) => {
			const next = {
				...prev,
				...patch
			};
			storage.setSettings(next);
			return next;
		});
	};
	const toggleBookmark = (item) => {
		setBookmarks((prev) => {
			const next = prev.some((b) => b.id === item.id) ? prev.filter((b) => b.id !== item.id) : [item, ...prev];
			storage.setBookmarks(next);
			return next;
		});
	};
	const updateReadingProgress = (surah, surahName, ayah) => {
		setProgress((prev) => {
			const readSurahs = prev.readSurahs.includes(surah) ? prev.readSurahs : [...prev.readSurahs, surah];
			const next = {
				lastSurah: surah,
				lastSurahName: surahName,
				lastAyah: ayah,
				totalAyahsRead: prev.totalAyahsRead + 1,
				readSurahs,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			};
			storage.setProgress(next);
			return next;
		});
	};
	const handleNavigate = (tab, options) => {
		if (options?.surah) setQuranJumpSurah(options.surah);
		if (options?.subTab) setWorshipSubTab(options.subTab);
		setActiveTab(tab);
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const handleDataRestored = () => {
		setSettings(storage.getSettings());
		setBookmarks(storage.getBookmarks());
		setProgress(storage.getProgress());
		setStatsTick((t) => t + 1);
	};
	const today = todayKey();
	const tasbihTodayCount = storage.getTasbihHistory().find((h) => h.date === today)?.count || 0;
	const amalCompletedCount = storage.getAmalForDate(today).length;
	const primaryNavItems = [
		{
			tab: "dashboard",
			labelBn: "হোম",
			labelEn: "Dashboard"
		},
		{
			tab: "quran",
			labelBn: "কুরআন",
			labelEn: "Quran"
		},
		{
			tab: "hadith",
			labelBn: "হাদিস",
			labelEn: "Hadith"
		},
		{
			tab: "worship",
			labelBn: "ইবাদত",
			labelEn: "Worship"
		},
		{
			tab: "library",
			labelBn: "লাইব্রেরি",
			labelEn: "Library"
		}
	];
	const isNavActive = (tab) => {
		if (tab === "library" && (activeTab === "masail" || activeTab === "ghazals")) return true;
		if (tab === "worship" && activeTab === "prayer") return true;
		return activeTab === tab;
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220] text-slate-900 dark:text-slate-100 islamic-geo-pattern transition-colors",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("header", {
				className: "sticky top-0 z-40 h-14 bg-white/95 dark:bg-[#0B1220]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							onClick: () => handleNavigate("dashboard"),
							className: "text-lg font-display font-bold tracking-tight text-[#1B3B6F] dark:text-[#F2D68A] whitespace-nowrap shrink-0 cursor-pointer",
							children: "Noor-e-Wahi"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("nav", {
							className: "hidden md:flex items-center gap-6 text-sm font-medium",
							children: primaryNavItems.map((item) => {
								const active = isNavActive(item.tab);
								return /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									onClick: () => handleNavigate(item.tab),
									className: `py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${active ? "text-[#1B3B6F] dark:text-[#F2D68A] border-[#B8860B]" : "text-slate-600 dark:text-slate-400 border-transparent hover:text-[#1B3B6F] dark:hover:text-slate-100"}`,
									children: isBn ? item.labelBn : item.labelEn
								}, item.tab);
							})
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "shrink-0",
							children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								onClick: () => handleNavigate("ai"),
								className: "min-h-[38px] px-4 py-1.5 rounded-lg bg-[#1B3B6F] hover:bg-[#142C54] dark:bg-[#C99726] dark:hover:bg-[#B8860B] text-white dark:text-[#0B1220] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer",
								children: isBn ? "এআই প্রশ্ন" : "Ask AI"
							})
						})
					]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "border-b border-slate-200/70 dark:border-slate-800/70 bg-white/60 dark:bg-[#111B2E]/50",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-3 overflow-x-auto",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "flex items-center gap-1.5 text-xs font-medium shrink-0",
						children: [
							{
								tab: "prayer",
								bn: "নামাজ ও কিবলা",
								en: "Prayer"
							},
							{
								tab: "masail",
								bn: "মাসায়েল",
								en: "Masail"
							},
							{
								tab: "ghazals",
								bn: "গজল ও নাশিদ",
								en: "Ghazals"
							},
							{
								tab: "library",
								bn: "জ্ঞানভাণ্ডার",
								en: "Knowledge"
							}
						].map((link) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							onClick: () => handleNavigate(link.tab),
							className: `px-2.5 py-1.5 rounded-md whitespace-nowrap transition-colors ${activeTab === link.tab ? "bg-[#1B3B6F]/10 dark:bg-blue-500/20 text-[#1B3B6F] dark:text-blue-300" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"}`,
							children: isBn ? link.bn : link.en
						}, link.tab))
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-1 shrink-0",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								onClick: () => handleNavigate("search"),
								"aria-label": "Universal Search",
								className: "min-h-[34px] px-2.5 inline-flex items-center gap-1 rounded-md text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "hidden sm:inline",
									children: isBn ? "খুঁজুন" : "Search"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								onClick: () => updateSettings({ language: isBn ? "en" : "bn" }),
								className: "min-h-[34px] px-2.5 rounded-md text-xs font-semibold text-[#1B3B6F] dark:text-[#F2D68A] hover:bg-slate-200/60 dark:hover:bg-slate-800 whitespace-nowrap",
								children: isBn ? "EN" : "বাংলা"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								onClick: () => updateSettings({ theme: settings.theme === "dark" ? "light" : "dark" }),
								"aria-label": "Toggle Light or Dark mode",
								className: "min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800",
								children: settings.theme === "dark" ? /* @__PURE__ */ import_jsx_runtime.jsx(Sun, { className: "w-4 h-4 text-[#D4A843]" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Moon, { className: "w-4 h-4 text-[#1B3B6F]" })
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								onClick: () => handleNavigate("settings"),
								"aria-label": "Settings and Offline Backup",
								className: "min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Settings, { className: "w-4 h-4" })
							})
						]
					})]
				})
			}),
			!isOnline && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				role: "status",
				className: "bg-[#9F1D2C] text-white text-xs font-bengali px-4 py-2",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "max-w-7xl mx-auto flex items-center justify-center gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(WifiOff, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isBn ? "ইন্টারনেট সংযোগ নেই। পূর্বে সংরক্ষিত কুরআন, হাদিস, দোয়া ও তাসবিহ অফলাইনে ব্যবহার করতে পারবেন।" : "No internet connection. Previously downloaded Quran, Hadith, Duas, and Tasbih remain available offline." })]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("main", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-28 md:pb-14",
				children: [
					activeTab === "dashboard" && /* @__PURE__ */ import_jsx_runtime.jsx(DashboardModule, {
						settings,
						bookmarks,
						progress,
						tasbihTodayCount,
						amalCompletedCount,
						onNavigate: handleNavigate
					}),
					activeTab === "quran" && /* @__PURE__ */ import_jsx_runtime.jsx(QuranModule, {
						settings,
						onUpdateSettings: updateSettings,
						bookmarks,
						onToggleBookmark: toggleBookmark,
						progress,
						onUpdateProgress: updateReadingProgress,
						initialSurah: quranJumpSurah
					}),
					activeTab === "hadith" && /* @__PURE__ */ import_jsx_runtime.jsx(HadithModule, {
						settings,
						bookmarks,
						onToggleBookmark: toggleBookmark
					}),
					activeTab === "prayer" && /* @__PURE__ */ import_jsx_runtime.jsx(PrayerModule, {
						settings,
						onUpdateSettings: updateSettings
					}),
					activeTab === "worship" && /* @__PURE__ */ import_jsx_runtime.jsx(WorshipModule, {
						settings,
						onUpdateSettings: updateSettings,
						bookmarks,
						onToggleBookmark: toggleBookmark,
						initialSubTab: worshipSubTab,
						onStatsChange: () => setStatsTick((t) => t + 1)
					}),
					activeTab === "masail" && /* @__PURE__ */ import_jsx_runtime.jsx(MasailModule, {
						settings,
						bookmarks,
						onToggleBookmark: toggleBookmark
					}),
					activeTab === "library" && /* @__PURE__ */ import_jsx_runtime.jsx(KnowledgeModule, { settings }),
					activeTab === "ghazals" && /* @__PURE__ */ import_jsx_runtime.jsx(GhazalModule, { settings }),
					activeTab === "ai" && /* @__PURE__ */ import_jsx_runtime.jsx(AiAssistantModule, { settings }),
					activeTab === "search" && /* @__PURE__ */ import_jsx_runtime.jsx(SearchModule, {
						settings,
						onNavigate: handleNavigate
					}),
					activeTab === "settings" && /* @__PURE__ */ import_jsx_runtime.jsx(SettingsBackupModule, {
						settings,
						onUpdateSettings: updateSettings,
						onDataRestored: handleDataRestored
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("footer", {
				className: "hidden md:block border-t border-slate-200 dark:border-slate-800 py-8 text-center text-xs text-slate-500",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "font-bengali",
						children: "Noor-e-Wahi (নূর-এ-ওহী) · প্রামাণ্য কুরআন, সহীহ হাদিস ও ইসলামী জ্ঞানের প্ল্যাটফর্ম"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								onClick: () => handleNavigate("search"),
								className: "hover:underline",
								children: "Search"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								onClick: () => handleNavigate("settings"),
								className: "hover:underline",
								children: "Offline & Backup"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								onClick: () => handleNavigate("ai"),
								className: "hover:underline",
								children: "Ask AI"
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("nav", {
				"aria-label": "Mobile navigation",
				className: "md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 pb-safe bg-white/95 dark:bg-[#0B1220]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center",
				children: [
					{
						tab: "dashboard",
						label: isBn ? "হোম" : "Home",
						icon: House
					},
					{
						tab: "quran",
						label: isBn ? "কুরআন" : "Quran",
						icon: BookOpen
					},
					{
						tab: "hadith",
						label: isBn ? "হাদিস" : "Hadith",
						icon: ScrollText
					},
					{
						tab: "prayer",
						label: isBn ? "নামাজ" : "Prayer",
						icon: Compass
					},
					{
						tab: "worship",
						label: isBn ? "তাসবিহ" : "Worship",
						icon: Sparkles
					}
				].map((item) => {
					const Icon = item.icon;
					const active = activeTab === item.tab;
					return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						onClick: () => handleNavigate(item.tab, item.tab === "worship" ? { subTab: "tasbih" } : void 0),
						className: `flex flex-col items-center justify-center h-full transition-colors ${active ? "text-[#1B3B6F] dark:text-[#F2D68A]" : "text-slate-500 dark:text-slate-400"}`,
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Icon, { className: "w-5 h-5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[10px] font-medium mt-0.5 whitespace-nowrap",
							children: item.label
						})]
					}, item.tab);
				})
			})
		]
	});
}
// src/main.tsx
import_client.createRoot(document.getElementById("root")).render(/* @__PURE__ */ import_jsx_runtime.jsx(App, {}));
export { NotificationType as n, WebPlugin as r, ImpactStyle as t };
