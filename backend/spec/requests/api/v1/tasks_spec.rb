require 'rails_helper'

RSpec.describe 'Api::V1::Tasks', type: :request do
  let(:valid_attributes) { { task: { title: 'Buy groceries' } } }
  let(:invalid_attributes) { { task: { title: '' } } }

  describe 'GET /api/v1/tasks' do
    it 'returns an empty array when no tasks exist' do
      get '/api/v1/tasks'
      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to eq([])
    end

    it 'returns tasks ordered by completed asc, created_at asc' do
      create(:task, :completed, title: 'Completed', created_at: 1.hour.ago)
      create(:task, title: 'Older', created_at: 2.hours.ago)
      create(:task, title: 'Newer', created_at: 1.minute.ago)

      get '/api/v1/tasks'
      expect(response).to have_http_status(:ok)

      tasks = response.parsed_body
      expect(tasks.length).to eq(3)
      expect(tasks[0]['title']).to eq('Older')
      expect(tasks[1]['title']).to eq('Newer')
      expect(tasks[2]['title']).to eq('Completed')
    end
  end

  describe 'POST /api/v1/tasks' do
    context 'with valid parameters' do
      it 'creates a new task and returns 201' do
        expect do
          post '/api/v1/tasks', params: valid_attributes
        end.to change(Task, :count).by(1)

        expect(response).to have_http_status(:created)
        body = response.parsed_body
        expect(body['title']).to eq('Buy groceries')
        expect(body['completed']).to be(false)
        expect(body['id']).to be_present
        expect(body['created_at']).to be_present
        expect(body['updated_at']).to be_present
      end
    end

    context 'with blank title' do
      it 'returns 422 with validation errors' do
        post '/api/v1/tasks', params: invalid_attributes
        expect(response).to have_http_status(:unprocessable_entity)

        body = response.parsed_body
        expect(body['errors']).to include(
          hash_including('field' => 'title', 'message' => "can't be blank")
        )
      end
    end

    context 'with title exceeding 500 characters' do
      it 'returns 422 with validation errors' do
        post '/api/v1/tasks', params: { task: { title: 'a' * 501 } }
        expect(response).to have_http_status(:unprocessable_entity)

        body = response.parsed_body
        expect(body['errors']).to include(
          hash_including('field' => 'title')
        )
      end
    end
  end

  describe 'GET /api/v1/tasks/:id' do
    it 'returns the task' do
      task = create(:task)
      get "/api/v1/tasks/#{task.id}"

      expect(response).to have_http_status(:ok)
      body = response.parsed_body
      expect(body['id']).to eq(task.id)
      expect(body['title']).to eq(task.title)
    end

    it 'returns 404 for nonexistent task' do
      get '/api/v1/tasks/999999'
      expect(response).to have_http_status(:not_found)

      body = response.parsed_body
      expect(body['errors']).to include(
        hash_including('field' => 'base', 'message' => 'Task not found')
      )
    end
  end

  describe 'PATCH /api/v1/tasks/:id' do
    let!(:task) { create(:task, title: 'Original title') }

    it 'toggles completed to true' do
      patch "/api/v1/tasks/#{task.id}", params: { task: { completed: true } }
      expect(response).to have_http_status(:ok)

      body = response.parsed_body
      expect(body['completed']).to be(true)
    end

    it 'toggles completed back to false' do
      task.update!(completed: true)
      patch "/api/v1/tasks/#{task.id}", params: { task: { completed: false } }
      expect(response).to have_http_status(:ok)

      body = response.parsed_body
      expect(body['completed']).to be(false)
    end

    it 'updates the title' do
      patch "/api/v1/tasks/#{task.id}", params: { task: { title: 'Updated title' } }
      expect(response).to have_http_status(:ok)

      body = response.parsed_body
      expect(body['title']).to eq('Updated title')
    end

    it 'returns 404 for nonexistent task' do
      patch '/api/v1/tasks/999999', params: { task: { completed: true } }
      expect(response).to have_http_status(:not_found)
    end

    it 'returns 422 for invalid update' do
      patch "/api/v1/tasks/#{task.id}", params: { task: { title: '' } }
      expect(response).to have_http_status(:unprocessable_entity)
    end
  end

  describe 'DELETE /api/v1/tasks/:id' do
    let!(:task) { create(:task) }

    it 'deletes the task and returns 204' do
      expect do
        delete "/api/v1/tasks/#{task.id}"
      end.to change(Task, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end

    it 'returns 404 for nonexistent task' do
      delete '/api/v1/tasks/999999'
      expect(response).to have_http_status(:not_found)
    end
  end
end
