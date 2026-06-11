import React from 'react';
import { WidgetConfig, DashboardLayoutType } from '../../../types/dashboard';
import DashboardCell from './DashboardCell';
import { type PdfMeta } from './pdfUtils';

interface DashboardGridProps {
  widgets: WidgetConfig[];
  /** Called when a cell's AI configurator produces a pivot state */
  onApplyWidget: (index: number, pivotState: Record<string, unknown>) => void;
  /** Manual path: opens the full-screen PivotTable editor */
  onManualWidget: (index: number) => void;
  surveySchema: { fields: { label: string; id: string }[] };
  surveyResponses: { responses: Record<string, unknown> }[];
  layoutType?: DashboardLayoutType;
  onCardRef?: (index: number, el: HTMLDivElement | null) => void;
  pdfMeta?: PdfMeta;
  zoom?: number;
}

const DashboardGrid = ({
  widgets,
  onApplyWidget,
  onManualWidget,
  surveySchema,
  surveyResponses,
  layoutType = 'layout-2',
  onCardRef,
  pdfMeta,
  zoom = 1,
}: DashboardGridProps) => {
  let gridSize = 2;
  let gridClass = 'grid-cols-1 lg:grid-cols-2';

  switch (layoutType) {
    case 'layout-1':
      gridSize = 1;
      gridClass = 'grid-cols-1';
      break;
    case 'layout-2':
      gridSize = 2;
      gridClass = 'grid-cols-1 lg:grid-cols-2';
      break;
    case 'layout-3':
      gridSize = 3;
      gridClass = 'grid-cols-1 lg:grid-cols-3';
      break;
    case 'layout-4':
      gridSize = 4;
      gridClass = 'grid-cols-1 md:grid-cols-2';
      break;
  }

  const slots = Array.from({ length: gridSize });

  return (
    <div style={{ zoom }} className="w-full">
      <div className={`grid gap-6 p-6 w-full transition-all duration-300 ${gridClass}`}>
        {slots.map((_, index) => {
          const widget = widgets[index];
          return (
            <DashboardCell
              key={`${widget ? widget.id : `empty-${index}`}-${layoutType}`}
              config={widget}
              onApply={(pivotState) => onApplyWidget(index, pivotState)}
              onManualEdit={() => onManualWidget(index)}
              surveySchema={surveySchema}
              surveyResponses={surveyResponses}
              onCardRef={(el) => onCardRef?.(index, el)}
              pdfMeta={pdfMeta}
            />
          );
        })}
      </div>
    </div>
  );
};

export default DashboardGrid;
