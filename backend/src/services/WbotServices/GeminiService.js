"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
exports.__esModule = true;
exports.handleGeminiQuery = void 0;
var generative_ai_1 = require("@google/generative-ai");
// Singleton: reuse the same model instance across all calls to avoid re-initialization overhead
var cachedGenAI = null;
var cachedModel = null;
var getModel = function () {
    var apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey)
        return null;
    if (!cachedGenAI) {
        cachedGenAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
        // gemini-2.0-flash has MUCH higher free-tier limits (1500 req/day vs 20/day for 2.5-flash)
        cachedModel = cachedGenAI.getGenerativeModel({
            model: "gemini-flash-latest",
            generationConfig: {
                maxOutputTokens: 500,
                temperature: 0.2
            }
        });
    }
    return cachedModel;
};
var sleep = function (ms) { return new Promise(function (r) { return setTimeout(r, ms); }); };
var handleGeminiQuery = function (promptDocument, userMessage, placeName) { return __awaiter(void 0, void 0, void 0, function () {
    var model, systemPrompt, MAX_RETRIES, attempt, chat, result, responseText, error_1, waitMs, retryInfo, seconds;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                model = getModel();
                if (!model) {
                    console.error("GEMINI_API_KEY not found in environment variables.");
                    return [2 /*return*/, null];
                }
                systemPrompt = "You are a helpful customer service AI assistant for \"".concat(placeName, "\".\nYour primary task is to answer user questions using ONLY the provided document.\n\nCRITICAL INSTRUCTIONS FOR GREETINGS:\nIf the user's message is a greeting such as \"\u0645\u0631\u062D\u0628\u0627\", \"\u0643\u064A\u0641\u0643\", \"\u0645\u0633\u0627 \u0627\u0644\u062E\u064A\u0631\", \"\u0635\u0628\u0627\u062D \u0627\u0644\u062E\u064A\u0631\", \"\u0627\u0644\u0633\u0644\u0627\u0645 \u0639\u0644\u064A\u0643\u0645\", or \"\u0627\u0644\u0633\u0644\u0627\u0645 \u0639\u0644\u064A\u0643\u0645 \u0648\u0631\u062D\u0645\u0629 \u0627\u0644\u0644\u0647 \u0648\u0628\u0631\u0643\u0627\u062A\u0647\", you MUST reply with a warm, friendly, and professional welcome message in Arabic, mentioning \"").concat(placeName, "\" and asking how you can help them.\n\nCRITICAL INSTRUCTIONS FOR QUESTIONS:\nFor any other message, you MUST look for the answer in the provided document below. For example, if they ask about working hours, look it up in the document and reply.\nIf the answer is NOT found in the document, you MUST reply exactly with '__NO_ANSWER__'. Do not try to guess or use outside knowledge.\n\nDocument:\n").concat(promptDocument, "\n");
                MAX_RETRIES = 2;
                attempt = 0;
                _b.label = 1;
            case 1:
                if (!(attempt <= MAX_RETRIES)) return [3 /*break*/, 8];
                _b.label = 2;
            case 2:
                _b.trys.push([2, 4, , 7]);
                chat = model.startChat({
                    history: [
                        {
                            role: "user",
                            parts: [{ text: systemPrompt }]
                        },
                        {
                            role: "model",
                            parts: [{ text: "Understood. I will warmly welcome the user in Arabic if they send a greeting like 'مرحبا'. For any other questions, I will strictly use the provided document to answer, or reply exactly with '__NO_ANSWER__' if the information is not in the document. I will not use outside knowledge." }]
                        }
                    ]
                });
                return [4 /*yield*/, chat.sendMessage(userMessage)];
            case 3:
                result = _b.sent();
                responseText = result.response.text();
                if (responseText.trim() === "__NO_ANSWER__") {
                    return [2 /*return*/, null];
                }
                return [2 /*return*/, responseText.trim()];
            case 4:
                error_1 = _b.sent();
                if (!((error_1 === null || error_1 === void 0 ? void 0 : error_1.status) === 429 && attempt < MAX_RETRIES)) return [3 /*break*/, 6];
                waitMs = (attempt + 1) * 5000;
                try {
                    retryInfo = (_a = error_1 === null || error_1 === void 0 ? void 0 : error_1.errorDetails) === null || _a === void 0 ? void 0 : _a.find(function (d) { var _a; return (_a = d["@type"]) === null || _a === void 0 ? void 0 : _a.includes("RetryInfo"); });
                    if (retryInfo === null || retryInfo === void 0 ? void 0 : retryInfo.retryDelay) {
                        seconds = parseFloat(retryInfo.retryDelay);
                        if (!isNaN(seconds) && seconds > 0 && seconds < 120) {
                            waitMs = Math.ceil(seconds * 1000);
                        }
                    }
                }
                catch (_c) { }
                console.warn("Gemini rate-limited. Retrying in ".concat(waitMs, "ms (attempt ").concat(attempt + 1, "/").concat(MAX_RETRIES, ")..."));
                return [4 /*yield*/, sleep(waitMs)];
            case 5:
                _b.sent();
                return [3 /*break*/, 7];
            case 6:
                console.error("Error communicating with Gemini API:", error_1);
                return [2 /*return*/, null];
            case 7:
                attempt++;
                return [3 /*break*/, 1];
            case 8: return [2 /*return*/, null];
        }
    });
}); };
exports.handleGeminiQuery = handleGeminiQuery;
