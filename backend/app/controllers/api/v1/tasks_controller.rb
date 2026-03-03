module Api
  module V1
    class TasksController < ApplicationController
      before_action :set_task, only: %i[show update destroy]

      def index
        tasks = Task.order(completed: :asc, created_at: :asc)
        render json: tasks
      end

      def show
        render json: @task
      end

      def create
        task = Task.create!(task_params)
        render json: task, status: :created
      end

      def update
        @task.update!(task_params)
        render json: @task
      end

      def destroy
        @task.destroy!
        head :no_content
      end

      private

      def set_task
        @task = Task.find(params[:id])
      end

      def task_params
        params.require(:task).permit(:title, :completed)
      end
    end
  end
end
