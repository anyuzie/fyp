import SurveyResponseModel from '../models/responses.model.js';
import SurveyModel from '../models/survey.model.js';

async function generateMockResponses(formId, count = 10) {
  const survey = await SurveyModel.findById(formId, 1); // Using user_id 1 to bypass draft restriction
  if (!survey) {
    console.error(`Survey with ID ${formId} not found or inaccessible`);
    return;
  }

  let schema = survey.schema_json;
  if (typeof schema === 'string') {
    try {
      schema = JSON.parse(schema);
    } catch (e) {
      console.error('Failed to parse schema_json', e);
      return;
    }
  }

  if (!schema.pages || !Array.isArray(schema.pages)) {
    console.error('Invalid schema: Missing pages array');
    return;
  }

  const elements = schema.pages.flatMap((page) => page.elements || []);

  for (let i = 0; i < count; i++) {
    const responses = {};
    elements.forEach((element) => {
      const { name, type, choices } = element;
      if (type === 'checkbox' || type === 'radiogroup' || type === 'dropdown') {
        if (choices && choices.length > 0) {
          const randomChoice = choices[Math.floor(Math.random() * choices.length)].value;
          responses[name] = type === 'checkbox' ? [randomChoice] : randomChoice;
        }
      } else if (type === 'text' || type === 'comment') {
        responses[name] = `Mock response ${i + 1} for ${name}`;
      } else if (type === 'rating') {
        responses[name] = Math.floor(Math.random() * 5) + 1;
      } else if (type === 'boolean') {
        responses[name] = Math.random() > 0.5;
      }
    });

    try {
      await SurveyResponseModel.create({
        form_id: formId,
        responses,
        user_id: 1, // Using the admin user
      });
      console.log(`Ingested mock response ${i + 1}/${count} for Survey ID ${formId}`);
    } catch (error) {
      console.error(`Failed to ingest response ${i + 1}:`, error.message);
    }
  }
}

const args = process.argv.slice(2);
const targetFormId = parseInt(args[0], 10);
const responseCount = parseInt(args[1], 10) || 10;

if (isNaN(targetFormId)) {
  console.log('Usage: node scripts/ingest_mock_responses.js <formId> [count]');
} else {
  generateMockResponses(targetFormId, responseCount)
    .then(() => {
      console.log('Ingestion complete');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Ingestion failed:', err);
      process.exit(1);
    });
}
