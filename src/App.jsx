import React, { useState, useRef, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MeetAgentsSection } from './components/MeetAgentsSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { FeaturesSection } from './components/FeaturesSection';
import { EventForm } from './components/EventForm';
import { AgentWorkflow } from './components/AgentWorkflow';
import { JudgeExperience } from './components/JudgeExperience';
import { EventDashboard } from './components/EventDashboard';
import { SignInModal } from './components/SignInModal';
import { ToastContainer } from './components/ToastContainer';
import { Footer } from './components/Footer';
import { JUDGE_SAMPLE_EVENT } from './data/judgeSample';
import { runEventPlanStream } from './services/planClient';
import { ArrowLeft, Compass } from 'lucide-react';

const INITIAL_AGENT_STATES = {
  mastermind: 'pending',
  workhorse: 'pending',
  devils_advocate: 'pending',
  final_plan: 'pending',
};

export default function App() {
  const [activeView, setActiveView] = useState('landing'); // 'landing' | 'workspace'
  const [signedInUser, setSignedInUser] = useState(null);
  const [signInOpen, setSignInOpen] = useState(false);

  // Planner & Agent Pipeline State
  const [formInitialValues, setFormInitialValues] = useState(null);
  const [lastSubmittedInput, setLastSubmittedInput] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [agentStates, setAgentStates] = useState(INITIAL_AGENT_STATES);
  const [activityLogs, setActivityLogs] = useState([]);
  const [correctionLoopCount, setCorrectionLoopCount] = useState(0);
  const [pipelineMode, setPipelineMode] = useState(null);
  const [pipelineError, setPipelineError] = useState('');
  const [planResult, setPlanResult] = useState(null);
  const [completedTaskIds, setCompletedTaskIds] = useState([]);
  const [showFormEditor, setShowFormEditor] = useState(true);

  // Toasts
  const [toasts, setToasts] = useState([]);
  const workspaceRef = useRef(null);

  const pushToast = useCallback((type, title, message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const scrollToSection = (sectionId) => {
    if (sectionId === 'planner-workspace') {
      setActiveView('workspace');
      setTimeout(() => {
        workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }

    if (activeView !== 'landing') {
      setActiveView('landing');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStartPlanning = () => {
    setActiveView('workspace');
    setShowFormEditor(true);
    setTimeout(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleVisitAsJudge = () => {
    setActiveView('workspace');
    setShowFormEditor(false);
    setIsGenerating(false);
    setPipelineError('');
    setPipelineMode('demo');
    setCorrectionLoopCount(JUDGE_SAMPLE_EVENT.correctionHistory.length);
    setAgentStates({
      mastermind: 'completed',
      workhorse: 'completed',
      devils_advocate: 'completed',
      final_plan: 'completed',
    });
    setActivityLogs(JUDGE_SAMPLE_EVENT.activityLogs);
    setFormInitialValues(JUDGE_SAMPLE_EVENT.eventInput);
    setPlanResult(JUDGE_SAMPLE_EVENT);
    // Pre-mark first 2 prep tasks so judges immediately see interactive checklist progress
    setCompletedTaskIds(['C1', 'C2']);
    pushToast(
      'info',
      'Judge Access Activated',
      'Loaded preconfigured Sample Event in Demo Mode with full 3-agent validation logs.'
    );
    setTimeout(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const executeOrchestration = async (eventInput) => {
    setActiveView('workspace');
    setLastSubmittedInput(eventInput);
    setIsGenerating(true);
    setPipelineError('');
    setPlanResult(null);
    setCompletedTaskIds([]);
    setCorrectionLoopCount(0);
    setActivityLogs([]);
    setPipelineMode(null);
    setAgentStates({
      mastermind: 'pending',
      workhorse: 'pending',
      devils_advocate: 'pending',
      final_plan: 'pending',
    });

    try {
      const finalPlan = await runEventPlanStream(eventInput, (evt) => {
        if (evt.mode) {
          setPipelineMode(evt.mode);
        }

        if (evt.log) {
          setActivityLogs((prev) => [
            ...prev,
            {
              agent: evt.agent || 'system',
              status: evt.status || 'info',
              message: evt.log,
              attempt: evt.attempt || 1,
              timestamp: evt.timestamp || new Date().toISOString(),
            },
          ]);
        }

        if (evt.type === 'agent_status') {
          setAgentStates((prev) => ({
            ...prev,
            [evt.agent]: evt.status,
          }));
        } else if (evt.type === 'correction_loop') {
          setCorrectionLoopCount((c) => c + 1);
          setAgentStates((prev) => ({
            ...prev,
            devils_advocate: 'needs_revision',
            workhorse: 'revising',
          }));
        } else if (evt.type === 'pipeline_completed') {
          setAgentStates({
            mastermind: 'completed',
            workhorse: 'completed',
            devils_advocate: 'completed',
            final_plan: 'completed',
          });
        }
      });

      setPlanResult(finalPlan);
      setShowFormEditor(false);
      pushToast(
        'success',
        'Event Plan Ready',
        finalPlan.mode === 'live'
          ? 'Generated and validated by Gemini across all 3 agents.'
          : 'Generated in Demo Mode with deterministic validation.'
      );
    } catch (err) {
      const msg = err?.message || 'Unable to generate event plan.';
      setPipelineError(msg);
      setAgentStates((prev) => {
        const next = { ...prev, final_plan: 'failed' };
        for (const key of ['mastermind', 'workhorse', 'devils_advocate']) {
          if (next[key] === 'processing' || next[key] === 'revising') {
            next[key] = 'failed';
          }
        }
        return next;
      });
      pushToast('error', 'Orchestration Error', msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleTask = (taskId) => {
    setCompletedTaskIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  const handleEditAndRegenerate = () => {
    if (planResult?.eventInput) {
      setFormInitialValues(planResult.eventInput);
    }
    setShowFormEditor(true);
    setTimeout(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleResetNewEvent = () => {
    setPlanResult(null);
    setPipelineError('');
    setActivityLogs([]);
    setCorrectionLoopCount(0);
    setAgentStates(INITIAL_AGENT_STATES);
    setCompletedTaskIds([]);
    setFormInitialValues(null);
    setShowFormEditor(true);
    pushToast('info', 'Workspace Reset', 'Configure a brand new event brief.');
  };

  return (
    <div className="min-h-screen bg-[#F8F7FF] text-[#211D35]">
      <Navbar
        activeView={activeView}
        onNavigateSection={scrollToSection}
        onOpenSignIn={() => setSignInOpen(true)}
        onVisitAsJudge={handleVisitAsJudge}
        signedInUser={signedInUser}
        onSignOut={() => {
          setSignedInUser(null);
          pushToast('info', 'Signed Out', 'Ended UI demo session.');
        }}
      />

      {activeView === 'landing' ? (
        <main>
          <HeroSection
            onStartPlanning={handleStartPlanning}
            onVisitAsJudge={handleVisitAsJudge}
          />
          <MeetAgentsSection />
          <HowItWorksSection onStartPlanning={handleStartPlanning} />
          <FeaturesSection
            onStartPlanning={handleStartPlanning}
            onVisitAsJudge={handleVisitAsJudge}
          />
        </main>
      ) : (
        <main
          ref={workspaceRef}
          id="planner-workspace"
          className="mx-auto max-w-7xl space-y-8 px-4 pb-20 pt-8 sm:px-6 lg:px-8"
        >
          {/* Workspace Breadcrumb Bar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveView('landing')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#211D35]/12 bg-white px-4 py-2 text-xs font-semibold text-[#211D35] transition hover:border-[#7655E8]/40 hover:text-[#7655E8]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Overview
            </button>

            <div className="flex items-center gap-2 text-xs font-medium text-[#211D35]/65">
              <Compass className="h-4 w-4 text-[#7655E8]" />
              <span>Agent Trio Workspace</span>
            </div>
          </div>

          {/* Event Form (shown when creating/editing, or collapsed once plan generated) */}
          {showFormEditor && (
            <EventForm
              initialValues={formInitialValues}
              isGenerating={isGenerating}
              onSubmit={executeOrchestration}
            />
          )}

          {/* Live Streaming Workflow during active generation or error */}
          {(isGenerating || pipelineError || (!planResult && activityLogs.length > 0)) && (
            <AgentWorkflow
              agentStates={agentStates}
              activityLogs={activityLogs}
              correctionLoopCount={correctionLoopCount}
              pipelineMode={pipelineMode}
              isRunning={isGenerating}
              error={pipelineError}
              onRetry={lastSubmittedInput ? () => executeOrchestration(lastSubmittedInput) : null}
              validationSummary={planResult?.validation?.validationStatus}
            />
          )}

          {/* Interactive Orchestration & Self-Correction Experience (Judge Mode & Completed Plans) */}
          {planResult && (
            <JudgeExperience
              planResult={planResult}
              agentStates={agentStates}
              completedTaskIds={completedTaskIds}
            />
          )}

          {/* Final Interactive Event Dashboard */}
          {planResult && (
            <EventDashboard
              planResult={planResult}
              completedTaskIds={completedTaskIds}
              onToggleTask={handleToggleTask}
              onEditAndRegenerate={handleEditAndRegenerate}
              onResetNewEvent={handleResetNewEvent}
            />
          )}
        </main>
      )}

      <Footer onNavigateSection={scrollToSection} onVisitAsJudge={handleVisitAsJudge} />

      <SignInModal
        isOpen={signInOpen}
        onClose={() => setSignInOpen(false)}
        onSignIn={(user) => {
          setSignedInUser(user);
          pushToast('success', 'Demo Session Active', `Signed in as ${user.email} (UI demo mode).`);
        }}
        onVisitAsJudge={handleVisitAsJudge}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
