// controllers/survey.controller.js
import SurveyModel from '../models/survey.model.js';
import { mapSurveySummaryList } from '../mapper/survey.mapper.js';

class SurveyController {
  normalizeTags(raw) {
    if (!Array.isArray(raw)) return [];

    const tags = raw
      .map((t) => {
        if (typeof t === 'string') return t.trim();

        if (t && typeof t === 'object') {
          const label = typeof t.label === 'string' ? t.label : undefined;
          const name = typeof t.name === 'string' ? t.name : undefined;
          return String(label ?? name ?? '').trim();
        }

        return '';
      })
      .filter(Boolean);

    return [...new Set(tags)].slice(0, 20);
  }

  isAdmin(user) {
    if (!user) return false;
    return user.role === 'admin' || user.user_role === 'admin' || user.app_role === 'admin';
  }

  buildShareableLink(shareToken) {
    return `${process.env.FRONTEND_URL}/surveys/respond/${shareToken}`;
  }

  // Admin only
  getAllsurveys = async (req, res) => {
    try {
      const { status, type } = req.query;
      const isAdmin = this.isAdmin(req.user);

      const validStatuses = ['draft', 'open', 'ready', 'closed'];
      if (status && !validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status parameter' });
      }

      const data = await SurveyModel.findAll({
        status,
        type,
        excludeDrafts: !isAdmin,
      });

      return res.status(200).json(mapSurveySummaryList(data));
    } catch (err) {
      console.error('Error in getAllsurveys:', err);
      return res.status(500).json({ error: 'Failed to retrieve surveys' });
    }
  };

  // Public listing only
  getPublicSurveys = async (req, res) => {
    try {
      const data = await SurveyModel.findPublicVisible();
      return res.status(200).json(mapSurveySummaryList(data));
    } catch (err) {
      console.error('Error in getPublicSurveys:', err);
      return res.status(500).json({ error: 'Failed to retrieve public surveys' });
    }
  };

  getStarredSurvey = async (req, res) => {
    try {
      const survey = await SurveyModel.getStarredSurvey();
      if (!survey) return res.status(404).json({ message: 'No starred survey found' });
      return res.status(200).json(survey);
    } catch (err) {
      console.error('Error in getStarredSurvey:', err);
      return res.status(500).json({ error: 'Failed to retrieve starred survey' });
    }
  };

  setStarredSurvey = async (req, res) => {
    try {
      if (!this.isAdmin(req.user)) return res.status(403).json({ error: 'Access denied' });
      const surveyId = req.params.id;
      const { action } = req.body;

      if (action === 'unpin') {
        await SurveyModel.unpinSurvey(surveyId);
        return res.status(200).json({ message: 'Survey unpinned successfully' });
      }

      await SurveyModel.setStarredSurvey(surveyId);
      return res.status(200).json({ message: 'Survey pinned successfully' });
    } catch (err) {
      console.error('Error in setStarredSurvey:', err);
      return res.status(500).json({ error: 'Failed to star survey' });
    }
  };

  // Admin only
  getById = async (req, res) => {
    try {
      const surveyId = req.params.id;
      const userId = req.user?.id || req.user?.user_id;
      const isAdmin = this.isAdmin(req.user);

      const survey = isAdmin
        ? await SurveyModel.findById(surveyId, userId, true)
        : await SurveyModel.findById(surveyId, userId);
      if (!survey) return res.status(404).json({ message: 'Survey not found' });
      if (survey.status === 'open' || survey.status === 'ready') {
        survey.shareableLink = `${process.env.FRONTEND_URL}/surveys/respond/${survey.share_token}`;
      }

      return res.status(200).json(survey);
    } catch (err) {
      console.error('getById error:', err);
      return res.status(500).json({ error: 'Error fetching survey' });
    }
  };

  // Mixed-access token endpoint
  getByToken = async (req, res) => {
    try {
      const { token } = req.params;
      const user = req.user || null;

      const survey = await SurveyModel.findByToken(token);
      if (!survey) {
        return res.status(404).json({ message: 'Survey not found' });
      }

      const isAdmin = this.isAdmin(user);
      const isPublic = survey.survey_type === 'PUBLIC';
      const isOpenLike = survey.status === 'open' || survey.status === 'ready';
      const isClosedLike = survey.status === 'draft' || survey.status === 'closed';

      // Rule 1: public + open/ready => anyone can access
      if (isPublic && isOpenLike) {
        survey.shareableLink = this.buildShareableLink(survey.share_token);
        return res.status(200).json(survey);
      }

      // Rule 2: draft/closed => admin only
      if (isClosedLike) {
        if (!isAdmin) {
          return res.status(403).json({ error: 'Access denied' });
        }

        survey.shareableLink = this.buildShareableLink(survey.share_token);
        return res.status(200).json(survey);
      }

      // Rule 3: authenticated + open/ready => parent linked to recipient school
      if (survey.survey_type === 'AUTHENTICATED' && isOpenLike) {
        if (!user?.user_id) {
          return res.status(401).json({ error: 'Authentication required' });
        }

        const userSchoolIds = await SurveyModel.getUserSchoolIds(user.user_id);
        const surveyRecipientIds = Array.isArray(survey.recipients) ? survey.recipients : [];

        const canAccess = surveyRecipientIds.some((schoolId) =>
          userSchoolIds.includes(Number(schoolId)),
        );

        if (!canAccess && !isAdmin) {
          return res.status(403).json({ error: 'Access denied' });
        }

        survey.shareableLink = this.buildShareableLink(survey.share_token);
        return res.status(200).json(survey);
      }

      return res.status(403).json({ error: 'Access denied' });
    } catch (err) {
      console.error('getByToken error:', err);
      return res.status(500).json({ error: 'Error fetching survey' });
    }
  };

  createSurvey = async (req, res) => {
    try {
      let surveyType = req.body.survey_type || 'AUTHENTICATED';
      if (req.body.metadata?.isDirected === false) {
        surveyType = 'PUBLIC';
      }

      const createdBy = req.user?.user_id;
      const tags = req.body.tags === undefined ? undefined : this.normalizeTags(req.body.tags);

      const surveyData = {
        ...req.body,
        tags,
        created_by: createdBy,
        survey_type: surveyType,
      };

      const newSurvey = await SurveyModel.create(surveyData);
      const shareableLink = this.buildShareableLink(newSurvey.share_token);

      return res.status(201).json({
        newSurvey,
        link: shareableLink,
        message: 'Survey created successfully',
      });
    } catch (err) {
      console.error('createSurvey error:', err);
      return res.status(500).json({ error: 'Could not create survey' });
    }
  };

  update = async (req, res) => {
    try {
      const userId = req.user?.id || req.user?.user_id;
      const userRole = req.user?.role || req.user?.user_role;
      const surveyId = req.params.id;
      const updates = req.body;

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ message: 'No fields to update' });
      }

      if (updates.status) {
        return res.status(400).json({
          error: 'Unable to edit status using this method',
        });
      }

      const isAdmin = this.isAdmin(req.user);
      const existingSurvey = await SurveyModel.findById(surveyId, userId, isAdmin);
      if (!existingSurvey) {
        return res.status(404).json({ error: 'Survey not found' });
      }
      if (existingSurvey.created_by !== userId && userRole !== 'admin') {
        return res.status(403).json({ error: 'You do not have permission to edit this survey' });
      }

      if (existingSurvey.status !== 'draft' && updates.schema_json) {
        return res.status(400).json({ error: 'Cannot edit questions while survey is live.' });
      }

      // Call the model to update the survey
      const updated = await SurveyModel.update(surveyId, updates);

      if (!updated) {
        return res.status(404).json({ message: 'Survey not found' });
      }

      return res.status(200).json(updated);
    } catch (err) {
      console.error('updateSurvey error:', err);
      return res.status(500).json({ error: 'Update failed', details: err.message });
    }
  };

  updateStatus = async (req, res) => {
    console.log('it ran here');
    try {
      const userId = req.user?.id || req.user?.user_id;
      const userRole = req.user?.role || req.user?.user_role;
      const surveyId = req.params.id;
      const { status: newStatus } = req.body;

      const isAdmin = this.isAdmin(req.user);
      const survey = await SurveyModel.findById(surveyId, userId, isAdmin);

      if (!survey) return res.status(404).json({ error: 'Survey not found' });
      if (survey.created_by != userId && userRole !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }

      switch (newStatus) {
        case 'open':
          if (survey.status !== 'draft') {
            return res
              .status(400)
              .json({ error: `Cannot open survey. Current status is '${survey.status}'.` });
          }

          if (!survey.title) {
            return res.status(400).json({ error: 'Title is required.' });
          }

          let schema = survey.schema_json;
          if (typeof schema === 'string') {
            try {
              schema = JSON.parse(schema);
            } catch {
              schema = {};
            }
          }

          const pages = Array.isArray(schema?.pages) ? schema.pages : [];
          const elementCount = pages.reduce((acc, p) => {
            const els = Array.isArray(p?.elements) ? p.elements : [];
            return acc + els.length;
          }, 0);

          if (elementCount === 0) {
            return res.status(400).json({ error: 'Cannot publish a survey without questions.' });
          }

          break;

        case 'closed': {
          const allowedOrigins = ['open', 'ready'];
          if (!allowedOrigins.includes(survey.status)) {
            return res
              .status(400)
              .json({ error: 'Survey cannot be closed from its current state.' });
          }
          break;
        }

        default:
          return res.status(400).json({
            error: `Invalid status transition to '${newStatus}'. Status updates are restricted.`,
          });
      }

      const result = await SurveyModel.update(surveyId, { status: newStatus });
      res.status(200).json({ message: `Survey is now ${newStatus}`, survey: result });
    } catch (err) {
      console.error('updateStatus error:', err);
      return res.status(500).json({ error: 'Status update failed', details: err.message });
    }
  };

  delete = async (req, res) => {
    try {
      const userId = req.user?.id || req.user?.user_id;
      const userRole = req.user?.role || req.user?.user_role;
      const surveyId = req.params.id;

      const isAdmin = this.isAdmin(req.user);
      const existingSurvey = await SurveyModel.findById(surveyId, userId, isAdmin);
      if (!existingSurvey) {
        return res.status(404).json({ message: 'Survey not found' });
      }

      if (existingSurvey.created_by !== userId && userRole !== 'admin') {
        return res.status(403).json({
          message: 'Survey not found or you do not have permission to delete it.',
        });
      }

      const deleted = await SurveyModel.delete(surveyId);
      if (!deleted)
        return res.status(404).json({
          message: 'Survey not found',
        });
      res.status(200).json({ message: 'Deleted successfully' });
    } catch (err) {
      console.error('deleteSurvey error:', err);
      return res.status(500).json({ error: 'Delete failed', details: err.message });
    }
  };

  getParentSurveys = async (req, res) => {
    try {
      const parentId = req.user?.user_id;
      console.log('hello this function is called');
      if (!parentId) {
        return res.status(401).json({ error: 'Authenticated parent not found' });
      }

      const surveys = await SurveyModel.getSurveyByParentId(parentId);
      return res.status(200).json(mapSurveySummaryList(surveys));
    } catch (err) {
      console.error('getParentSurveys error:', err);
      return res.status(500).json({ error: 'Failed to fetch parent surveys' });
    }
  };
}

export default new SurveyController();
