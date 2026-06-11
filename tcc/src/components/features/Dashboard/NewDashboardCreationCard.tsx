import React, { useState, useMemo, useEffect } from 'react';
import {
  getAllSurveys,
  getSurveyById,
  type BackendSurvey,
  type SurveySummary,
} from '@/src/lib/api/surveys';

// --- Types & Interfaces ---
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

// --- Transform BackendSurvey → local Survey shape ---
function extractQuestions(backendSurvey: BackendSurvey): Question[] {
  const schema = backendSurvey.schema_json;

  // SurveyJS pages format
  if (schema.pages?.length) {
    return schema.pages.flatMap((page) =>
      (page.elements ?? [])
        .filter((el) => el.type !== 'text' && el.type !== 'comment' && el.type !== 'commentbox')
        .map((el) => ({
          id: el.name,
          text: typeof el.title === 'string' ? el.title : el.name,
        })),
    );
  }

  // Flat questions format
  if (schema.questions?.length) {
    return schema.questions
      .filter((q) => q.type !== 'text' && q.type !== 'comment' && q.type !== 'commentbox')
      .map((q) => ({
        id: q.id,
        text: q.question,
      }));
  }

  return [];
}

function mapBackendSurveys(backendSurveys: BackendSurvey[]): Survey[] {
  return backendSurveys.map((s) => ({
    id: String(s.form_id),
    title: s.title,
    questions: extractQuestions(s),
    questionsLoaded: true,
  }));
}

function mapSurveySummaries(surveys: SurveySummary[]): Survey[] {
  return surveys.map((s) => ({
    id: String(s.form_id),
    title: s.title,
    questions: [],
    questionsLoaded: false,
  }));
}

export const NewDashboardCreationCard: React.FC = () => {
  // --- Data state ---
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  // ↑ Initialized with the correct defaults so we don't need to call
  //   setState synchronously inside the effect below.

  // --- Selection state ---
  const [selectedSurveyIds, setSelectedSurveyIds] = useState<string[]>([]);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);

  // --- Fetch real surveys on mount ---
  useEffect(() => {
    let cancelled = false;

    getAllSurveys()
      .then((data) => {
        if (cancelled) return;
        // Filter only closed surveys
        const closedSurveys = data.filter((s) => s.status === 'closed');
        setSurveys(mapSurveySummaries(closedSurveys));
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('NewDashboardCreationCard: failed to load surveys', err);
        setLoadError('Failed to load surveys. Please try again.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // --- Derived state ---
  const selectedSurveys = useMemo(
    () => surveys.filter((s) => selectedSurveyIds.includes(s.id)),
    [surveys, selectedSurveyIds],
  );

  useEffect(() => {
    const missingIds = selectedSurveyIds.filter((id) => {
      const survey = surveys.find((s) => s.id === id);
      return survey && !survey.questionsLoaded;
    });

    if (missingIds.length === 0) return;

    Promise.all(missingIds.map((id) => getSurveyById(Number(id))))
      .then((details) => {
        setSurveys((prev) => {
          const loaded = mapBackendSurveys(details);
          return prev.map((survey) => loaded.find((item) => item.id === survey.id) ?? survey);
        });
      })
      .catch((err) => {
        console.error('NewDashboardCreationCard: failed to load survey details', err);
      });
  }, [selectedSurveyIds, surveys]);

  // --- Handlers ---
  const handleSurveyToggle = (surveyId: string) => {
    setSelectedSurveyIds((prevIds) => {
      const isSelected = prevIds.includes(surveyId);
      if (isSelected) {
        const newSurveyIds = prevIds.filter((id) => id !== surveyId);

        // De-select all questions belonging to this survey
        const surveyToDeselect = surveys.find((s) => s.id === surveyId);
        if (surveyToDeselect) {
          const questionIdsToRemove = surveyToDeselect.questions.map((q) => q.id);
          setSelectedQuestionIds((prevQIds) =>
            prevQIds.filter((qId) => !questionIdsToRemove.includes(qId)),
          );
        }

        return newSurveyIds;
      } else {
        return [...prevIds, surveyId];
      }
    });
  };

  const handleQuestionToggle = (questionId: string) => {
    setSelectedQuestionIds((prev) => {
      if (prev.includes(questionId)) {
        return prev.filter((id) => id !== questionId);
      }
      return [...prev, questionId];
    });
  };

  const handleSelectAllQuestionsForSurvey = (surveyId: string) => {
    const survey = surveys.find((s) => s.id === surveyId);
    if (!survey) return;

    const allQuestionIds = survey.questions.map((q) => q.id);
    const areAllSelected = allQuestionIds.every((qId) => selectedQuestionIds.includes(qId));

    if (areAllSelected) {
      setSelectedQuestionIds((prev) => prev.filter((qId) => !allQuestionIds.includes(qId)));
    } else {
      setSelectedQuestionIds((prev) => {
        const set = new Set(prev);
        allQuestionIds.forEach((id) => set.add(id));
        return Array.from(set);
      });
    }
  };

  const totalQuestionsSelected = selectedQuestionIds.length;
  const totalSurveysSelected = selectedSurveyIds.length;

  // --- Render ---
  return (
    <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg border border-gray-100 p-8 font-sans">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Create New Dashboard</h2>
        <p className="text-gray-500 mt-1 text-sm">
          Select surveys and specific questions to build your dashboard view.
        </p>
      </div>

      {/* STEP 1: Survey Selection */}
      <div className="mb-8 bg-gray-50 p-6 rounded-xl border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">
              1
            </span>
            Select Surveys
          </h3>
        </div>

        {isLoading && <p className="text-sm text-gray-500 py-4 text-center">Loading surveys…</p>}

        {loadError && <p className="text-sm text-red-500 py-4 text-center">{loadError}</p>}

        {!isLoading && !loadError && surveys.length === 0 && (
          <p className="text-sm text-gray-400 py-4 text-center">
            No closed surveys available. Please close a survey to begin visualizing its data.
          </p>
        )}
        {!isLoading && !loadError && surveys.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {surveys.map((survey) => {
              const isSelected = selectedSurveyIds.includes(survey.id);
              return (
                <label
                  key={survey.id}
                  className={`flex items-start gap-3 p-3.5 rounded-lg border-2 cursor-pointer transition-all ${
                    isSelected
                      ? 'border-indigo-500 bg-white ring-1 ring-indigo-500 shadow-sm'
                      : 'border-transparent bg-white shadow-sm hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    className="mt-0.5 w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer transition-colors"
                    checked={isSelected}
                    onChange={() => handleSurveyToggle(survey.id)}
                  />
                  <span
                    className={`text-sm ${isSelected ? 'font-semibold text-indigo-900' : 'text-gray-700'}`}
                  >
                    {survey.title}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* STEP 2: Question Selection */}
      <div
        className={`transition-all duration-500 ease-in-out ${selectedSurveys.length > 0 ? 'opacity-100 mb-8 max-h-[2000px]' : 'opacity-0 max-h-0 overflow-hidden'}`}
      >
        <div className="bg-white p-6 rounded-xl border-2 border-indigo-50 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-5 flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">
              2
            </span>
            Select Questions to Display
          </h3>

          <div className="space-y-6">
            {selectedSurveys.map((survey) => {
              const allQuestionIds = survey.questions.map((q) => q.id);
              const selectedQuestionsCount = allQuestionIds.filter((qId) =>
                selectedQuestionIds.includes(qId),
              ).length;

              const isAllSelected =
                selectedQuestionsCount === allQuestionIds.length && allQuestionIds.length > 0;
              const isIndeterminate =
                selectedQuestionsCount > 0 && selectedQuestionsCount < allQuestionIds.length;

              return (
                <div
                  key={survey.id}
                  className="bg-gray-50/50 rounded-lg p-5 border border-gray-200 hover:border-indigo-200 transition-colors"
                >
                  <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-3">
                    <h4 className="font-semibold text-indigo-900">{survey.title}</h4>
                    <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-600 hover:text-indigo-700 transition-colors bg-white px-3 py-1.5 rounded-md border border-gray-200 shadow-sm">
                      <input
                        type="checkbox"
                        className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer"
                        checked={isAllSelected}
                        ref={(input) => {
                          if (input) input.indeterminate = isIndeterminate;
                        }}
                        onChange={() => handleSelectAllQuestionsForSurvey(survey.id)}
                      />
                      Select All
                    </label>
                  </div>

                  {survey.questions.length === 0 ? (
                    <p className="text-sm text-gray-400 pl-2">
                      {survey.questionsLoaded
                        ? 'No questions found in this survey.'
                        : 'Loading questions...'}
                    </p>
                  ) : (
                    <div className="space-y-2.5 pl-2">
                      {survey.questions.map((question) => {
                        const isQuestionSelected = selectedQuestionIds.includes(question.id);
                        return (
                          <label
                            key={question.id}
                            className={`flex items-start gap-3 p-2.5 rounded-md cursor-pointer transition-all ${
                              isQuestionSelected ? 'bg-indigo-50/50' : 'hover:bg-gray-100'
                            }`}
                          >
                            <input
                              type="checkbox"
                              className="mt-0.5 w-4 h-4 text-indigo-500 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer"
                              checked={isQuestionSelected}
                              onChange={() => handleQuestionToggle(question.id)}
                            />
                            <span
                              className={`text-sm leading-snug ${isQuestionSelected ? 'text-indigo-950 font-medium' : 'text-gray-600'}`}
                            >
                              {question.text}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* SUMMARY */}
      <div className="mt-8 pt-6 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 px-5 py-4 rounded-xl flex items-center gap-4 w-full sm:w-auto shadow-sm">
          <div className="p-2 bg-white rounded-lg shadow-sm">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-indigo-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-0.5">
              Selection Summary
            </span>
            <span className="font-semibold text-gray-800">
              {totalSurveysSelected === 1 ? '1 Survey' : `${totalSurveysSelected} Surveys`},{' '}
              <span className="text-indigo-700">
                {totalQuestionsSelected === 1
                  ? '1 Question'
                  : `${totalQuestionsSelected} Questions`}
              </span>
            </span>
          </div>
        </div>

        <button
          className="px-8 py-3.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200 transition-all shadow-lg hover:shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none flex items-center gap-2"
          disabled={totalSurveysSelected === 0 || totalQuestionsSelected === 0}
        >
          Create Dashboard
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default NewDashboardCreationCard;
