import React from 'react';
import { Dashboard } from '../../../types/dashboard';

interface DashboardTabsProps {
  dashboards: Dashboard[];
  activeDashboardId: string;
  onSwitchDashboard: (id: string) => void;
  onAddDashboard: () => void;
  onDeleteDashboard: (id: string, name: string) => void;
}

const DashboardTabs = ({
  dashboards,
  activeDashboardId,
  onSwitchDashboard,
  onAddDashboard,
  onDeleteDashboard,
}: DashboardTabsProps) => {
  return (
    <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 border-b border-gray-200">
      {dashboards.map((dashboard) => (
        <div
          key={dashboard.id}
          className={`
                        group flex items-center rounded-t-lg transition-all duration-200 border-b-2
                        ${
                          activeDashboardId === dashboard.id
                            ? 'bg-white text-indigo-600 border-indigo-600 shadow-sm'
                            : 'bg-transparent text-gray-500 border-transparent hover:text-gray-700 hover:bg-gray-50'
                        }
                    `}
        >
          <button
            onClick={() => onSwitchDashboard(dashboard.id)}
            className="px-4 py-2 font-medium text-sm focus:outline-none"
          >
            {dashboard.name}
          </button>

          {/* Only show delete if it's saved (has ID not starting with 'dash-') OR if we want to allow deleting unsaved ones too. 
              The requirement is "delete saved dashboard templates". Usually draft ones can be deleted too. 
              Let's allow deleting any. */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDeleteDashboard(dashboard.id, dashboard.name);
            }}
            className={`
              mr-2 p-1 rounded-full text-gray-400 opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 transition-all
              ${activeDashboardId === dashboard.id ? 'opacity-100' : ''}
            `}
            title="Delete Dashboard"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      ))}

      <button
        onClick={onAddDashboard}
        className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 transition-colors ml-2"
        title="Create New Dashboard"
      >
        <span className="text-xl leading-none mb-0.5">+</span>
      </button>
    </div>
  );
};

export default DashboardTabs;
