// controllers/response.controller.js
import SurveyResponseModel from '../models/responses.model.js';
import SurveyModel from '../models/survey.model.js';
import NotificationModel from '../models/notification.model.js';

class ResponseController {
  // POST /responses
  create = async (req, res) => {
    try {
      const responseData = {
        ...req.body,
        user_id: req.user?.user_id ?? null,
      };

      const newResponse = await SurveyResponseModel.create(responseData);
      const surveyId = newResponse.form_id;

      if (surveyId) {
        const promoted = await SurveyModel.checkAndPromoteStatus(surveyId);
        if (promoted) {
          await NotificationModel.pushToAdmins(
            'survey_ready',
            `Survey "${promoted.title}" has reached its response target`,
            {
              surveyId: promoted.form_id,
              surveyTitle: promoted.title,
              // TODO: replace with the actual survey detail/results page link
              link: '',
            },
          );
        }
      }
      res.status(201).json(newResponse);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };

  // GET /responses/form/:formId
  getByFormId = async (req, res) => {
    try {
      const { formId } = req.params;
      const data = await SurveyResponseModel.findByFormId(formId);
      res.status(200).json(data);
    } catch (error) {
      console.error('getByFormId error:', error);
      res.status(500).json({ error: 'Failed to fetch responses' });
    }
  };

  // GET /responses/public/form/:formId
  getByFormIdPublic = async (req, res) => {
    try {
      const { formId } = req.params;

      // We should technically verify the survey is PUBLIC here, but assuming it is
      // since the frontend portal accessed it
      const survey = await SurveyModel.findById(formId);
      if (!survey) return res.status(404).json({ error: 'Survey not found' });
      if (survey.survey_type !== 'PUBLIC') {
        return res.status(403).json({ error: 'Survey is not public' });
      }

      const data = await SurveyResponseModel.findByFormId(formId);
      res.status(200).json(data);
    } catch (error) {
      console.error('getByFormIdPublic error:', error);
      res.status(500).json({ error: 'Failed to fetch public responses' });
    }
  };

  // GET /responses/:id
  getOne = async (req, res) => {
    try {
      const response = await SurveyResponseModel.findById(req.params.id);
      if (!response) return res.status(404).json({ message: 'Response not found' });
      res.status(200).json(response);
    } catch (error) {
      console.error('getOneResponse error:', error);
      res.status(500).json({ error: 'Error retrieving response' });
    }
  };

  // DELETE /responses/:id
  delete = async (req, res) => {
    try {
      const success = await SurveyResponseModel.delete(req.params.id);
      if (!success) return res.status(404).json({ message: 'Response not found' });
      res.status(200).json({ message: 'Response deleted successfully' });
    } catch (error) {
      console.error('deleteResponse error:', error);
      res.status(500).json({ error: 'Delete failed' });
    }
  };

  // DELETE /responses/bulk  { ids: number[] }
  deleteMany = async (req, res) => {
    try {
      const { ids } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: 'ids must be a non-empty array' });
      }
      const deleted = await SurveyResponseModel.deleteByIds(ids.map(Number));
      res.status(200).json({ deleted });
    } catch (error) {
      console.error('deleteMany error:', error);
      res.status(500).json({ error: 'Bulk delete failed' });
    }
  };

  // DELETE /responses/form/:formId
  deleteByForm = async (req, res) => {
    try {
      await SurveyResponseModel.deleteByFormId(req.params.formId);
      res.status(200).json({ message: `All responses for form ${req.params.formId} cleared` });
    } catch (error) {
      console.error('deleteByForm error:', error);
      res.status(500).json({ error: 'Batch delete failed' });
    }
  };
}

export default new ResponseController();
