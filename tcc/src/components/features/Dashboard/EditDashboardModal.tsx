import React, { useState, useEffect, useMemo } from 'react';
import { DashboardLayoutType, Dashboard } from '../../../types/dashboard';
import { getAllSurveys, getSurveyById } from '../../../lib/api/surveys';

// --- Types for Survey Selection ---
interface Question {
  id: string;
  text: string;
}
interface Survey {
  id: string;
  title: string;
  questions: Question[];
  questionsLoaded: boolean;
}

interface EditDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEdit: (
    name: string,
    description: string,
    layout: DashboardLayoutType,
    surveyIds: string[],
    questionIds: string[],
  ) => void;
  dashboard: Dashboard | null;
}

const EditDashboardModal = ({ isOpen, onClose, onEdit, dashboard }: EditDashboardModalProps) => {
  // Step State
  const [step, setStep] = useState(1);
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [layout, setLayout] = useState<DashboardLayoutType>('layout-2');

  // Selection State
  const [selectedSurveyIds, setSelectedSurveyIds] = useState<string[]>([]);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);

  // Derived Selection State
  const selectedSurveys = useMemo(
    () => surveys.filter((s) => selectedSurveyIds.includes(s.id)),
    [selectedSurveyIds, surveys],
  );

  useEffect(() => {
    const missingIds = selectedSurveyIds.filter((id) => {
      const survey = surveys.find((s) => s.id === id);
      return survey && !survey.questionsLoaded;
    });

    if (missingIds.length === 0) return;

    Promise.all(missingIds.map((id) => getSurveyById(Number(id))))
      .then((details) => {
        setSurveys((prev) =>
          prev.map((survey) => {
            const detail = details.find((item) => String(item.form_id) === survey.id);
            if (!detail) return survey;

            const questions: Question[] = [];

            if (detail.schema_json?.questions) {
              detail.schema_json.questions.forEach((q) => {
                if (q.type !== 'text' && q.type !== 'comment' && q.type !== 'commentbox') {
                  questions.push({ id: q.id, text: q.question });
                }
              });
            }

            if (detail.schema_json?.pages) {
              detail.schema_json.pages.forEach((page) => {
                page.elements?.forEach((el) => {
                  if (el.type !== 'text' && el.type !== 'comment' && el.type !== 'commentbox') {
                    questions.push({
                      id: el.name,
                      text: el.title || el.name,
                    });
                  }
                });
              });
            }

            return { ...survey, questions, questionsLoaded: true };
          }),
        );
      })
      .catch((error) => {
        console.error('Failed to fetch survey details:', error);
      });
  }, [selectedSurveyIds, surveys]);

  useEffect(() => {
    if (dashboard && isOpen) {
      setName(dashboard.name || '');
      setDescription(dashboard.description || '');
      setLayout(dashboard.layoutType || 'layout-2');
      setSelectedSurveyIds(dashboard.surveyIds || []);
      setSelectedQuestionIds(dashboard.questionIds || []);
      setStep(1);
    }
  }, [dashboard, isOpen]);

  // Fetch Surveys
  useEffect(() => {
    if (isOpen) {
      const fetchSurveys = async () => {
        setIsLoading(true);
        try {
          const response = await getAllSurveys();
          // Filter only closed surveys
          const closedSurveys = response.filter((s) => s.status === 'closed');

          const mappedSurveys: Survey[] = closedSurveys.map((s) => ({
            id: s.form_id.toString(),
            title: s.title,
            questions: [],
            questionsLoaded: false,
          }));
          setSurveys(mappedSurveys);
        } catch (error) {
          console.error('Failed to fetch surveys:', error);
        } finally {
          setIsLoading(false);
        }
      };
      if (surveys.length === 0) fetchSurveys();
    }
  }, [isOpen, surveys.length]);

  if (!isOpen) return null;

  // --- Handlers ---
  const handleSurveyToggle = (surveyId: string) => {
    setSelectedSurveyIds((prev) => {
      const isSelected = prev.includes(surveyId);
      if (isSelected) {
        const survey = surveys.find((s) => s.id === surveyId);
        const qIdsToRemove = survey?.questions.map((q) => q.id) || [];
        setSelectedQuestionIds((qPrev) => qPrev.filter((id) => !qIdsToRemove.includes(id)));
        return prev.filter((id) => id !== surveyId);
      }
      return [...prev, surveyId];
    });
  };

  const handleQuestionToggle = (qId: string) => {
    setSelectedQuestionIds((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && selectedQuestionIds.length > 0) {
      onEdit(name.trim(), description.trim(), layout, selectedSurveyIds, selectedQuestionIds);
      // Reset is handled by useEffect when modal re-opens
      onClose();
    }
  };

  const renderLayoutOption = (
    type: DashboardLayoutType,
    title: string,
    visual: React.ReactNode,
  ) => (
    <div
      onClick={() => setLayout(type)}
      className={`cursor-pointer rounded-xl border-2 p-3 transition-all ${
        layout === type
          ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600'
          : 'border-gray-200 bg-white'
      }`}
    >
      <div className="h-14 bg-gray-100 rounded mb-2 flex items-center justify-center">{visual}</div>
      <h3 className="font-semibold text-gray-900 text-[10px] text-center">{title}</h3>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Header with Progress */}
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Edit Dashboard</h2>
            <p className="text-sm text-gray-500">
              Step {step} of 2: {step === 1 ? 'General Info' : 'Data Selection'}
            </p>
          </div>
          <div className="flex gap-1">
            <div
              className={`h-1.5 w-8 rounded-full ${step >= 1 ? 'bg-indigo-600' : 'bg-gray-200'}`}
            />
            <div
              className={`h-1.5 w-8 rounded-full ${step >= 2 ? 'bg-indigo-600' : 'bg-gray-200'}`}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          {step === 1 ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Dashboard Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Marketing KPIs"
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-lg h-24 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-4">
                  Grid Layout
                </label>
                <div className="grid grid-cols-4 gap-4">
                  {renderLayoutOption(
                    'layout-1',
                    'Single',
                    <div className="w-10 h-8 bg-gray-400 rounded" />,
                  )}
                  {renderLayoutOption(
                    'layout-2',
                    'Split',
                    <div className="grid grid-cols-2 gap-1">
                      <div className="w-4 h-8 bg-gray-400 rounded" />
                      <div className="w-4 h-8 bg-gray-400 rounded" />
                    </div>,
                  )}
                  {renderLayoutOption(
                    'layout-3',
                    'Three',
                    <div className="grid grid-cols-3 gap-1">
                      <div className="w-3 h-8 bg-gray-400 rounded" />
                      <div className="w-3 h-8 bg-gray-400 rounded" />
                      <div className="w-3 h-8 bg-gray-400 rounded" />
                    </div>,
                  )}
                  {renderLayoutOption(
                    'layout-4',
                    'Quad',
                    <div className="grid grid-cols-2 grid-rows-2 gap-1">
                      <div className="w-4 h-3 bg-gray-400 rounded" />
                      <div className="w-4 h-3 bg-gray-400 rounded" />
                      <div className="w-4 h-3 bg-gray-400 rounded" />
                      <div className="w-4 h-3 bg-gray-400 rounded" />
                    </div>,
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
              {/* Survey Selection Grid */}
              <section>
                <h3 className="font-bold text-gray-700 mb-4">1. Pick Surveys</h3>
                <div className="grid grid-cols-2 gap-3">
                  {isLoading ? (
                    <div className="col-span-2 py-8 text-center text-gray-400">
                      Loading surveys...
                    </div>
                  ) : surveys.length === 0 ? (
                    <div className="col-span-2 py-8 text-center text-gray-400">
                      No closed surveys available. Please close a survey to begin visualizing its
                      data.
                    </div>
                  ) : (
                    surveys.map((s) => (
                      <label
                        key={s.id}
                        className={`flex items-center gap-3 p-3 border-2 rounded-xl cursor-pointer transition-all ${selectedSurveyIds.includes(s.id) ? 'border-indigo-600 bg-indigo-50' : 'border-gray-100 hover:border-gray-200'}`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedSurveyIds.includes(s.id)}
                          onChange={() => handleSurveyToggle(s.id)}
                          className="w-4 h-4 text-indigo-600"
                        />
                        <span className="text-sm font-medium text-gray-800">{s.title}</span>
                      </label>
                    ))
                  )}
                </div>
              </section>

              {/* Question Selection */}
              {selectedSurveys.length > 0 &&
                (() => {
                  const allQIds = selectedSurveys.flatMap((s) => s.questions.map((q) => q.id));
                  const allSelected =
                    allQIds.length > 0 && allQIds.every((id) => selectedQuestionIds.includes(id));
                  const someSelected = allQIds.some((id) => selectedQuestionIds.includes(id));
                  return (
                    <section className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-700">2. Select Questions</h3>
                        <label className="flex items-center gap-2 cursor-pointer select-none text-sm text-indigo-600 hover:text-indigo-800">
                          <input
                            type="checkbox"
                            className="w-4 h-4 text-indigo-500"
                            checked={allSelected}
                            ref={(el) => {
                              if (el) el.indeterminate = someSelected && !allSelected;
                            }}
                            onChange={() => setSelectedQuestionIds(allSelected ? [] : allQIds)}
                          />
                          Select all
                        </label>
                      </div>
                      {selectedSurveys.map((survey) => {
                        const surveyQIds = survey.questions.map((q) => q.id);
                        const surveyAll = surveyQIds.every((id) =>
                          selectedQuestionIds.includes(id),
                        );
                        const surveySome = surveyQIds.some((id) =>
                          selectedQuestionIds.includes(id),
                        );
                        return (
                          <div
                            key={survey.id}
                            className="border border-gray-100 rounded-xl p-4 bg-gray-50/50"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <p className="text-xs font-bold text-indigo-600 uppercase">
                                {survey.title}
                              </p>
                              <label className="flex items-center gap-1.5 cursor-pointer select-none text-xs text-indigo-500 hover:text-indigo-700">
                                <input
                                  type="checkbox"
                                  className="w-3.5 h-3.5 text-indigo-500"
                                  checked={surveyAll}
                                  ref={(el) => {
                                    if (el) el.indeterminate = surveySome && !surveyAll;
                                  }}
                                  onChange={() =>
                                    setSelectedQuestionIds((prev) =>
                                      surveyAll
                                        ? prev.filter((id) => !surveyQIds.includes(id))
                                        : [...new Set([...prev, ...surveyQIds])],
                                    )
                                  }
                                />
                                Select all
                              </label>
                            </div>
                            <div className="grid grid-cols-1 gap-2">
                              {survey.questions.map((q) => (
                                <label
                                  key={q.id}
                                  className="flex items-center gap-3 p-2 hover:bg-white rounded-lg cursor-pointer"
                                >
                                  <input
                                    type="checkbox"
                                    checked={selectedQuestionIds.includes(q.id)}
                                    onChange={() => handleQuestionToggle(q.id)}
                                    className="w-4 h-4 text-indigo-500"
                                  />
                                  <span className="text-sm text-gray-600">{q.text}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </section>
                  );
                })()}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
          <button
            onClick={onClose}
            className="text-sm font-medium text-gray-500 hover:text-gray-700"
          >
            Cancel
          </button>
          <div className="flex gap-3">
            {step === 2 && (
              <button
                onClick={() => setStep(1)}
                className="px-6 py-2 border border-gray-200 rounded-xl hover:bg-white transition-all text-sm font-semibold"
              >
                Back
              </button>
            )}
            {step === 1 ? (
              <button
                onClick={() => setStep(2)}
                disabled={!name.trim()}
                className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-all text-sm font-semibold shadow-md"
              >
                Next: Select Data
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={selectedQuestionIds.length === 0}
                className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-all text-sm font-semibold shadow-md"
              >
                Save Dashboard ({selectedQuestionIds.length} qns)
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditDashboardModal;
