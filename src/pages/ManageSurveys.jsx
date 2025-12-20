import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  ArrowLeft, 
  Briefcase, 
  Loader2, 
  Plus,
  DollarSign,
  Users,
  CheckCircle,
  Edit,
  Trash2,
  Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";

export default function ManageSurveys() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [surveys, setSurveys] = useState([]);
  const [showSurveyForm, setShowSurveyForm] = useState(false);
  const [editingSurvey, setEditingSurvey] = useState(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const [surveyForm, setSurveyForm] = useState({
    title: "",
    description: "",
    questions: [],
    reward_per_response: 0,
    target_responses: 100,
    active: true
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const listings = await base44.entities.Listing.list();
      const found = listings.find(l => l.id === listingId);
      if (found?.business_details?.surveys) {
        setSurveys(found.business_details.surveys || []);
      }
      return found;
    },
    enabled: !!listingId,
  });

  const updateListingMutation = useMutation({
    mutationFn: (data) => base44.entities.Listing.update(listingId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listing', listingId] });
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
    },
  });

  const handleAddQuestion = () => {
    setSurveyForm({
      ...surveyForm,
      questions: [
        ...surveyForm.questions,
        { id: `q-${Date.now()}`, text: "", type: "text" }
      ]
    });
  };

  const handleQuestionChange = (questionId, field, value) => {
    setSurveyForm({
      ...surveyForm,
      questions: surveyForm.questions.map(q => 
        q.id === questionId ? { ...q, [field]: value } : q
      )
    });
  };

  const handleRemoveQuestion = (questionId) => {
    setSurveyForm({
      ...surveyForm,
      questions: surveyForm.questions.filter(q => q.id !== questionId)
    });
  };

  const calculateTotalCost = () => {
    const questionsCost = surveyForm.questions.length * 1; // $1 per question
    const rewardsCost = surveyForm.reward_per_response * surveyForm.target_responses;
    return questionsCost + rewardsCost;
  };

  const handleSaveSurvey = () => {
    if (!surveyForm.title.trim() || surveyForm.questions.length === 0) {
      alert('Please add a title and at least one question.');
      return;
    }

    const surveyToSave = {
      ...surveyForm,
      id: editingSurvey?.id || `survey-${Date.now()}`,
      created_date: editingSurvey?.created_date || new Date().toISOString(),
      responses: editingSurvey?.responses || 0,
      total_cost: calculateTotalCost()
    };

    let updatedSurveys;
    if (editingSurvey) {
      updatedSurveys = surveys.map(s => s.id === editingSurvey.id ? surveyToSave : s);
    } else {
      updatedSurveys = [...surveys, surveyToSave];
    }

    setSurveys(updatedSurveys);
    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        surveys: updatedSurveys
      }
    });

    setSurveyForm({
      title: "",
      description: "",
      questions: [],
      reward_per_response: 0,
      target_responses: 100,
      active: true
    });
    setShowSurveyForm(false);
    setEditingSurvey(null);
  };

  const handleEditSurvey = (survey) => {
    setEditingSurvey(survey);
    setSurveyForm(survey);
    setShowSurveyForm(true);
  };

  const handleDeleteSurvey = (surveyId) => {
    if (!window.confirm('Are you sure you want to delete this survey?')) return;

    const updatedSurveys = surveys.filter(s => s.id !== surveyId);
    setSurveys(updatedSurveys);
    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        surveys: updatedSurveys
      }
    });
  };

  const handleToggleActive = (surveyId) => {
    const updatedSurveys = surveys.map(s => 
      s.id === surveyId ? { ...s, active: !s.active } : s
    );
    setSurveys(updatedSurveys);
    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        surveys: updatedSurveys
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl(`ManageListing?id=${listingId}`))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Profile Management
        </Button>

        {showSuccessMessage && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <div>
              <h3 className="font-medium text-green-900">Survey Saved Successfully!</h3>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div 
                className="w-16 h-16 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#00897B20' }}
              >
                <Briefcase className="w-8 h-8" style={{ color: '#00897B' }} />
              </div>
              <div>
                <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  Surveys
                </h1>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  {listing?.company_name}
                </p>
              </div>
            </div>

            <Button
              onClick={() => {
                setShowSurveyForm(!showSurveyForm);
                setEditingSurvey(null);
                setSurveyForm({
                  title: "",
                  description: "",
                  questions: [],
                  reward_per_response: 0,
                  target_responses: 100,
                  active: true
                });
              }}
              className="md-ripple"
              style={{ backgroundColor: '#00897B', color: 'white' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Survey
            </Button>
          </div>

          <div className="bg-blue-50 rounded-lg p-6 mb-6 border border-blue-200">
            <h3 className="font-medium text-blue-900 mb-2">How Surveys Work</h3>
            <div className="space-y-1 text-sm text-blue-800">
              <p>• Create surveys for PlentyFlow members to take</p>
              <p>• Cost: $1 per question + rewards for respondents</p>
              <p>• Members earn income by completing your surveys</p>
              <p>• View results and analytics in real-time</p>
            </div>
          </div>
        </div>

        {showSurveyForm && (
          <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
            <h2 className="text-2xl font-medium mb-6">
              {editingSurvey ? 'Edit Survey' : 'Create New Survey'}
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Survey Title *</label>
                <Input
                  value={surveyForm.title}
                  onChange={(e) => setSurveyForm({ ...surveyForm, title: e.target.value })}
                  placeholder="e.g., Customer Satisfaction Survey"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <Textarea
                  value={surveyForm.description}
                  onChange={(e) => setSurveyForm({ ...surveyForm, description: e.target.value })}
                  placeholder="Brief description of what this survey is about..."
                  className="h-24"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Reward Per Response ($)</label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={surveyForm.reward_per_response}
                    onChange={(e) => setSurveyForm({ ...surveyForm, reward_per_response: parseFloat(e.target.value) || 0 })}
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Target Responses</label>
                  <Input
                    type="number"
                    min="1"
                    value={surveyForm.target_responses}
                    onChange={(e) => setSurveyForm({ ...surveyForm, target_responses: parseInt(e.target.value) || 100 })}
                    placeholder="100"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium">Questions ({surveyForm.questions.length})</h3>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddQuestion}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Question
                  </Button>
                </div>

                {surveyForm.questions.length > 0 ? (
                  <div className="space-y-4">
                    {surveyForm.questions.map((question, index) => (
                      <div key={question.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <h4 className="font-medium">Question {index + 1}</h4>
                          <button
                            type="button"
                            onClick={() => handleRemoveQuestion(question.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium mb-2">Question Text</label>
                            <Input
                              value={question.text}
                              onChange={(e) => handleQuestionChange(question.id, 'text', e.target.value)}
                              placeholder="Enter your question..."
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium mb-2">Question Type</label>
                            <select
                              value={question.type}
                              onChange={(e) => handleQuestionChange(question.id, 'type', e.target.value)}
                              className="w-full px-4 py-2 rounded-lg border bg-white"
                            >
                              <option value="text">Text Response</option>
                              <option value="rating">Rating (1-5)</option>
                              <option value="multiple_choice">Multiple Choice</option>
                              <option value="yes_no">Yes/No</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 border rounded-lg bg-gray-50">
                    <p style={{ color: 'var(--md-text-secondary)' }}>
                      No questions added yet. Click "Add Question" to create one.
                    </p>
                  </div>
                )}
              </div>

              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-medium mb-3">Cost Breakdown</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--md-text-secondary)' }}>
                      Questions ({surveyForm.questions.length} × $1.00)
                    </span>
                    <span className="font-medium">${surveyForm.questions.length.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--md-text-secondary)' }}>
                      Rewards ({surveyForm.target_responses} × ${surveyForm.reward_per_response.toFixed(2)})
                    </span>
                    <span className="font-medium">
                      ${(surveyForm.reward_per_response * surveyForm.target_responses).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t text-base">
                    <span className="font-medium">Total Cost</span>
                    <span className="font-bold text-lg" style={{ color: '#00897B' }}>
                      ${calculateTotalCost().toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={handleSaveSurvey}
                  disabled={!surveyForm.title.trim() || surveyForm.questions.length === 0 || updateListingMutation.isPending}
                  style={{ backgroundColor: '#00897B', color: 'white' }}
                >
                  {updateListingMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      {editingSurvey ? 'Update Survey' : 'Create Survey'}
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowSurveyForm(false);
                    setEditingSurvey(null);
                    setSurveyForm({
                      title: "",
                      description: "",
                      questions: [],
                      reward_per_response: 0,
                      target_responses: 100,
                      active: true
                    });
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <h2 className="text-2xl font-medium mb-6">Your Surveys</h2>

          {surveys.length > 0 ? (
            <div className="space-y-4">
              {surveys.map((survey) => (
                <div key={survey.id} className="border rounded-lg p-6 hover:md-elevation-2 md-transition">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-medium">{survey.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          survey.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {survey.active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      {survey.description && (
                        <p className="text-sm mb-3" style={{ color: 'var(--md-text-secondary)' }}>
                          {survey.description}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4" />
                          <span>${survey.reward_per_response.toFixed(2)} per response</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          <span>{survey.responses || 0} / {survey.target_responses} responses</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Briefcase className="w-4 h-4" />
                          <span>{survey.questions.length} questions</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleActive(survey.id)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditSurvey(survey)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteSurvey(survey.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex justify-between text-sm">
                      <span style={{ color: 'var(--md-text-secondary)' }}>Total Cost</span>
                      <span className="font-medium">${survey.total_cost.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm mt-1">
                      <span style={{ color: 'var(--md-text-secondary)' }}>Created</span>
                      <span>{format(new Date(survey.created_date), 'MMM d, yyyy')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Briefcase className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <h3 className="text-xl font-medium mb-2">No Surveys Yet</h3>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Click "Create Survey" to get started
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}