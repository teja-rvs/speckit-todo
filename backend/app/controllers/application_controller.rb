class ApplicationController < ActionController::API
  rescue_from ActiveRecord::RecordNotFound do |exception|
    model_name = exception.model&.underscore&.humanize || 'Record'
    render json: {
      errors: [{ field: 'base', message: "#{model_name} not found" }]
    }, status: :not_found
  end

  rescue_from ActiveRecord::RecordInvalid do |exception|
    errors = exception.record.errors.map do |error|
      { field: error.attribute.to_s, message: error.message }
    end
    render json: { errors: errors }, status: :unprocessable_content
  end
end
