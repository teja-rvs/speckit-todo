class RequestBodyLimit
  MAX_BODY_SIZE = 1_048_576 # 1 MB

  def initialize(app)
    @app = app
  end

  def call(env)
    content_length = env['CONTENT_LENGTH'].to_i
    if content_length > MAX_BODY_SIZE
      return [
        413,
        { 'Content-Type' => 'application/json' },
        [{ errors: [{ field: 'base', message: 'Request body too large' }] }.to_json]
      ]
    end

    if env['rack.input']
      body = env['rack.input'].read
      env['rack.input'].rewind
      if body.bytesize > MAX_BODY_SIZE
        return [
          413,
          { 'Content-Type' => 'application/json' },
          [{ errors: [{ field: 'base', message: 'Request body too large' }] }.to_json]
        ]
      end
    end

    @app.call(env)
  end
end
