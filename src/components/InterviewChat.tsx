import React from "react";
import { ArrowLeft, Send, RotateCcw, SkipForward, Clock, Target } from "lucide-react";
import nlp from "compromise";

// ✅ Context-Aware NLP Keywords
const keywordTips: Record<string, string[]> = {
  "Explain the difference between process and thread.": ["process", "thread", "parallel", "execution"],
  "What is the time and space complexity of quicksort?": ["time complexity", "space complexity", "pivot", "divide and conquer"],
  "What is a race condition, and how do you prevent it?": ["concurrency", "locks", "threads", "synchronization"],
  "Explain how garbage collection works.": ["heap", "memory", "automatic", "allocation"],
  "What is the difference between REST and GraphQL?": ["api", "endpoint", "query", "schema"],
  "What is polymorphism?": ["inheritance", "oop", "method overriding", "abstraction"],
  "Explain how hash tables work internally.": ["hash", "buckets", "collision", "key value"],
  "What is the purpose of using indexing in databases?": ["index", "performance", "b-tree", "query"],
  "How does a load balancer distribute traffic?": ["load", "balancer", "round robin", "scalability"],
  "What happens when you type a URL in the browser and press enter?": ["dns", "http", "tcp", "rendering"],

  "Explain the difference between primary key and foreign key.": ["primary key", "foreign key", "relationship", "database"],
  "Write an SQL query to get the top 5 most sold products.": ["sql", "limit", "order by", "group by"],
  "Explain left join vs right join.": ["join", "table", "common", "merge"],
  "What does a box plot represent?": ["median", "quartile", "outlier", "distribution"],
  "Explain correlation vs causation.": ["correlation", "relationship", "dependence", "causality"],

  "Explain supervised vs unsupervised learning.": ["classification", "clustering", "labels", "training data"],
  "What is overfitting and how do you prevent it?": ["regularization", "cross-validation", "bias", "variance"],
  "Explain bias vs variance.": ["bias", "variance", "tradeoff", "error"],
  "What is cross-validation?": ["train", "test", "folds", "validation"],
  "Describe the working of a random forest.": ["tree", "ensemble", "bagging", "model"],

  "Explain the CAP theorem.": ["consistency", "availability", "partition", "distributed"],
  "Explain caching and its types.": ["cache", "memory", "redis", "invalidation"],
  "What is sharding?": ["database", "partition", "horizontal", "scaling"],

  "What is a PRD?": ["product requirement", "document", "feature", "specification"],
  "Explain the MoSCoW prioritization technique.": ["must have", "should have", "could have", "won’t have"],
  "Explain A/B testing.": ["experiment", "variant", "hypothesis", "control"]
};

interface Message {
  id: string;
  type: "question" | "answer" | "feedback";
  content: string;
  score?: number;
  timestamp: Date;
  keywords?: string[];
  intent?: string;
}

interface InterviewChatProps {
  role: string;
  domain: string;
  mode: "technical" | "behavioral";
  onBack: () => void;
  onComplete: (messages: Message[], finalScore: number) => void;
}

export function InterviewChat({ role, domain, mode, onBack, onComplete }: InterviewChatProps) {
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [currentAnswer, setCurrentAnswer] = React.useState("");
  const [currentQuestion, setCurrentQuestion] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(false);
  const [sessionStartTime] = React.useState(new Date());
  const [isRecording, setIsRecording] = React.useState(false);

  // 🎤 Voice recording logic
  const startRecording = () => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Speech recognition not supported in this browser. Use Chrome for best results.");
      return;
    }
    const SpeechRecognition = (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setCurrentAnswer((prev) => prev + " " + transcript);
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);
    recognition.start();
  };

  // === Template-based Questions for All Roles ===
  const questions = React.useMemo(() => {
    const technical = {
      "software-engineer": {
        General: [
          "Explain the difference between process and thread.",
          "What is the time and space complexity of quicksort?",
          "What is a race condition, and how do you prevent it?",
          "Explain how garbage collection works.",
          "What is the difference between REST and GraphQL?",
          "What is polymorphism?",
          "Explain how hash tables work internally.",
          "What is the purpose of using indexing in databases?",
          "How does a load balancer distribute traffic?",
          "What happens when you type a URL in the browser and press enter."
        ]
      },
      "data-analyst": {
        General: [
          "Explain the difference between primary key and foreign key.",
          "Write an SQL query to get the top 5 most sold products.",
          "What is the difference between WHERE and HAVING?",
          "Explain left join vs right join.",
          "What does a box plot represent?",
          "Explain correlation vs causation.",
          "What is data normalization?",
          "How do you handle missing data?",
          "What is the purpose of pivot tables?",
          "What is a KPI?"
        ]
      },
      "product-manager": {
        General: [
          "What is a PRD?",
          "Explain the difference between user stories and requirements.",
          "What is a North Star Metric?",
          "Explain the MoSCoW prioritization technique.",
          "What is the product lifecycle?",
          "How do you measure product-market fit?",
          "Explain A/B testing.",
          "What is the Kano model?",
          "How do you define success for a new feature?",
          "What is the difference between roadmap and backlog?"
        ]
      },
      "data-scientist": {
        General: [
          "Explain supervised vs unsupervised learning.",
          "What is overfitting and how do you prevent it?",
          "Explain bias vs variance.",
          "What is cross-validation?",
          "Describe the working of a random forest.",
          "What is a confusion matrix?",
          "Explain L1 vs L2 regularization.",
          "What is the curse of dimensionality?",
          "Explain gradient descent.",
          "How do you handle imbalanced datasets?"
        ]
      },
      "system-designer": {
        General: [
          "Explain the CAP theorem.",
          "What is the difference between horizontal and vertical scaling?",
          "Explain caching and its types.",
          "What is sharding?",
          "Explain event-driven architecture.",
          "How does a message queue work?",
          "Explain strong vs eventual consistency.",
          "How does a CDN reduce latency?",
          "What is a microservice architecture?",
          "What is the purpose of API gateways?"
        ]
      }
    };

    const behavioral = {
      "software-engineer": {
        General: [
          "Tell me about a challenge you solved in your last project.",
          "Describe a time you had to debug a difficult issue.",
          "Tell me about a time you disagreed with your team.",
          "Describe a time you were under pressure with deadlines.",
          "Tell me about a situation where you went beyond your job role.",
          "Describe a time you helped another teammate.",
          "Give an example of when you optimized code or a system.",
          "Tell me about your biggest mistake and how you fixed it.",
          "Explain a time when you had to learn something new quickly.",
          "Tell me about a feature you built end-to-end."
        ]
      },
      "data-analyst": {
        General: [
          "Describe a project where your insights made a business impact.",
          "Tell me about a time you cleaned a messy dataset.",
          "Describe a time you had to present findings to leadership.",
          "Tell me about a time you worked with someone non-technical.",
          "Explain a situation where data changed the decision-making.",
          "Tell me about a time you found an unexpected trend.",
          "Describe a challenge you faced when merging datasets.",
          "Tell me about a metric you created.",
          "Describe a time you worked with limited data.",
          "Tell me about a tight-deadline analysis you completed."
        ]
      },
      "product-manager": {
        General: [
          "Tell me about a conflict you resolved with engineering.",
          "Describe a product you improved.",
          "Tell me about a failed product decision and what you learned.",
          "Describe a time you led a cross-functional team.",
          "Tell me about a time you prioritized customer needs.",
          "Describe a time when stakeholders disagreed with your direction.",
          "Tell me about a time you used data to justify a decision.",
          "Describe how you handle tight deadlines.",
          "Tell me about a feature you launched successfully.",
          "Describe a time you managed scope creep."
        ]
      },
      "data-scientist": {
        General: [
          "Tell me about a time you explained a complex model to non-technical people.",
          "Describe a time when your model failed and what you did.",
          "Tell me about a project where you worked with messy data.",
          "Describe a situation where business constraints affected your model.",
          "Tell me about a time you improved model performance.",
          "Describe a challenge you faced while selecting features.",
          "Tell me about your most impactful ML project.",
          "Describe how you handled disagreement over model choice.",
          "Tell me about a time you worked with a cross-functional team.",
          "Describe a time when your insights changed a business decision."
        ]
      },
      "system-designer": {
        General: [
          "Tell me about a system you designed from scratch.",
          "Describe a time you resolved a performance bottleneck.",
          "Tell me about a time you optimized system reliability.",
          "Describe a situation where you handled system failure.",
          "Tell me about a conflict while choosing tech stack.",
          "Describe a challenging architecture problem.",
          "Tell me about a time you mentored someone in system design.",
          "Describe your approach to documenting architecture.",
          "Tell me about a time you had to scale a system under heavy load.",
          "Describe a time you balanced cost vs performance."
        ]
      }
    };

    return mode === "technical"
      ? technical[role as keyof typeof technical]?.General || []
      : behavioral[role as keyof typeof behavioral]?.General || [];
  }, [role, domain, mode]);

  React.useEffect(() => {
    if (questions.length > 0) {
      const firstQuestion: Message = { id: "1", type: "question", content: questions[0], timestamp: new Date() };
      setMessages([firstQuestion]);
    }
    setIsLoading(false);
  }, [questions]);

  // === NLP Feedback Generator (Enhanced Scoring)
  const generateFeedback = (answer: string, question: string) => {
    try {
      const doc = nlp(answer);
      const keywords = doc.nouns().out("array");
      const wordCount = answer.trim().split(/\s+/).length;

      let intent = "neutral";
      if (answer.includes("?")) intent = "clarification";
      else if (answer.toLowerCase().includes("example")) intent = "example_based";
      else if (answer.toLowerCase().includes("design")) intent = "solution_oriented";
      else if (answer.toLowerCase().includes("problem")) intent = "problem_solving";

      let score = 5;
      const expected = keywordTips[question] || [];
      const matched = expected.filter(k => answer.toLowerCase().includes(k.toLowerCase())).length;
      score += matched;
      if (keywords.length > 5) score += 1;
      if (wordCount > 50) score += 1;
      if (matched === 0) score -= 2;
      score = Math.max(1, Math.min(10, score));

      let feedback = `🧠 Intent: ${intent}. Used ${keywords.length} key terms (${keywords.slice(0, 4).join(", ")}). `;
      feedback += `Word count: ${wordCount}. `;
      if (matched === 0) feedback += "Try including more domain-specific terms. ";
      else feedback += "Good use of relevant concepts! ";

      return { feedback, score, intent, keywords };
    } catch {
      return { feedback: "Error analyzing response.", score: 5, intent: "neutral", keywords: [] };
    }
  };

  // === Submit Answer
  const handleSubmitAnswer = async () => {
    if (!currentAnswer.trim()) return;
    setIsLoading(true);

    const answerMsg: Message = { id: Date.now().toString(), type: "answer", content: currentAnswer, timestamp: new Date() };
    const { feedback, score, intent, keywords } = generateFeedback(currentAnswer, questions[currentQuestion]);
    const fbMsg: Message = {
      id: (Date.now() + 1).toString(),
      type: "feedback",
      content: feedback,
      score,
      timestamp: new Date(),
      intent,
      keywords
    };

    setMessages(prev => [...prev, answerMsg, fbMsg]);
    setIsLoading(false);

    if (currentQuestion < questions.length - 1) {
      setTimeout(() => {
        const nextQ: Message = { id: (Date.now() + 2).toString(), type: "question", content: questions[currentQuestion + 1], timestamp: new Date() };
        setMessages(prev => [...prev, nextQ]);
        setCurrentQuestion(prev => prev + 1);
      }, 1000);
    } else {
      const scores = [...messages, fbMsg].filter(m => m.type === "feedback" && m.score).map(m => m.score!);
      const finalScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 5;
      onComplete([...messages, answerMsg, fbMsg], finalScore);
    }

    setCurrentAnswer("");
  };

  const handleRetry = () => setCurrentAnswer("");

  const handleSkip = () => {
    const skipMsg: Message = { id: Date.now().toString(), type: "answer", content: "[Skipped]", timestamp: new Date() };
    setMessages(prev => [...prev, skipMsg]);
    if (currentQuestion < questions.length - 1) {
      const nextQ: Message = { id: (Date.now() + 1).toString(), type: "question", content: questions[currentQuestion + 1], timestamp: new Date() };
      setMessages(prev => [...prev, nextQ]);
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const elapsed = Math.floor((Date.now() - sessionStartTime.getTime()) / 60000);

  // === UI Rendering (same)
  return (
    <div className="max-w-4xl mx-auto p-6 h-screen flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </button>
        <div className="flex items-center space-x-6 text-sm text-gray-600">
          <div className="flex items-center">
            <Target className="w-4 h-4 mr-1" /> Q {currentQuestion + 1}/{questions.length}
          </div>
          <div className="flex items-center">
            <Clock className="w-4 h-4 mr-1" /> {elapsed} min
          </div>
        </div>
      </div>

      <div className="flex-1 bg-white border rounded-lg p-6 overflow-y-auto mb-6">
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.type === "answer" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-3xl p-4 rounded-lg ${
                m.type === "question"
                  ? "bg-blue-50 border-l-4 border-blue-600"
                  : m.type === "answer"
                  ? "bg-gray-100"
                  : "bg-green-50 border-l-4 border-green-600"
              }`}
            >
              {m.type === "feedback" && (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-green-700">Feedback</span>
                    {m.score && <span className="bg-green-600 text-white px-2 py-1 rounded text-sm">{m.score}/10</span>}
                  </div>
                  {m.intent && <p className="text-xs italic text-gray-600 mb-1">Intent: {m.intent}</p>}
                  {m.keywords && (
                    <p className="text-xs text-gray-500 mb-2">Keywords: {m.keywords.slice(0, 5).join(", ")}</p>
                  )}
                </>
              )}
              <p className="text-sm">{m.content}</p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 p-4 rounded-lg text-sm text-gray-600">
              🔍 Analyzing your response with NLP...
            </div>
          </div>
        )}
      </div>

      {currentQuestion < questions.length && !isLoading && (
        <div className="bg-white border rounded-lg p-4">
          <div className="flex space-x-2 mb-3">
            <button onClick={handleRetry} className="flex items-center px-3 py-2 text-sm text-gray-600 border rounded-md hover:bg-gray-50">
              <RotateCcw className="w-4 h-4 mr-1" /> Clear
            </button>
            <button onClick={handleSkip} className="flex items-center px-3 py-2 text-sm text-gray-600 border rounded-md hover:bg-gray-50">
              <SkipForward className="w-4 h-4 mr-1" /> Skip
            </button>
          </div>

          <div className="flex space-x-3 items-start">
            <textarea
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              placeholder="Type your answer or use mic..."
              className="flex-1 p-3 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              onKeyPress={(e) => {
                if (e.key === "Enter" && e.ctrlKey) handleSubmitAnswer();
              }}
            />
            <button
              onClick={startRecording}
              className={`px-3 py-3 rounded-full border ${
                isRecording ? "bg-red-600 text-white" : "bg-gray-100 hover:bg-gray-200"
              }`}
            >
              {isRecording ? "⏹️" : "🎙️"}
            </button>
            <button
              onClick={handleSubmitAnswer}
              disabled={!currentAnswer.trim()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
            >
              <Send className="w-4 h-4 mr-2" /> Submit
            </button>
          </div>
          {isRecording && <p className="text-sm text-red-600 mt-2 animate-pulse">🎧 Listening...</p>}
          <p className="text-xs text-gray-500 mt-2">Press Ctrl+Enter to submit your answer</p>
        </div>
      )}
    </div>
  );
}
