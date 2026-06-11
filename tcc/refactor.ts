import { Project } from 'ts-morph';
import * as path from 'path';

const project = new Project({
  tsConfigFilePath: 'tsconfig.json',
});

const basePath = path.join(__dirname, 'src', 'components');

const moves: Record<string, string> = {
  // Global Layouts and Shells
  'BackgroundShell.tsx': 'layouts/BackgroundShell.tsx',
  'appbar.tsx': 'layouts/appbar.tsx',
  'sidebar.tsx': 'layouts/sidebar.tsx',

  // Shared Atoms and Inputs
  'GenericButton.tsx': 'shared/GenericButton.tsx',
  'Numberfields.tsx': 'shared/Numberfields.tsx',
  'PhoneNumber.tsx': 'shared/PhoneNumber.tsx',
  'UniversalFilter.tsx': 'shared/UniversalFilter.tsx',
  'schoolDropdown.tsx': 'shared/schoolDropdown.tsx',

  // Domain-specific Feature Modules
  'onboardingform.tsx': 'features/onboardingform.tsx',
  'ChildDetails.tsx': 'features/ChildDetails.tsx',
  'AccountManagement.tsx': 'features/AccountManagement.tsx',
  'pivotTableV2.tsx': 'features/visualisation/pivotTableV2.tsx',
  'pivotTableV2Impl.tsx': 'features/visualisation/pivotTableV2Impl.tsx',

  // Directories
  authentication: 'features/authentication',
  Dashboard: 'features/Dashboard',
  'survey-creation': 'features/survey-creation',
  'survey-embed': 'features/survey-embed',
  template: 'features/template',
  'react-pivottable': 'features/visualisation/react-pivottable',
};

Object.entries(moves).forEach(([oldPath, newPath]) => {
  const fullOldPath = path.join(basePath, oldPath);
  const fullNewPath = path.join(basePath, newPath);

  const file = project.getSourceFile(
    (f) => f.getFilePath() === fullOldPath || f.getFilePath().endsWith(oldPath),
  );
  if (file) {
    console.log(`Moving file ${oldPath} to ${newPath}`);
    file.move(fullNewPath);
  } else {
    const dir = project.getDirectory(fullOldPath);
    if (dir) {
      console.log(`Moving directory ${oldPath} to ${newPath}`);
      dir.move(fullNewPath);
    } else {
      console.log(`Could not find file or directory: ${oldPath}`);
    }
  }
});

console.log('Saving changes...');
project.saveSync();
console.log('Done!');
