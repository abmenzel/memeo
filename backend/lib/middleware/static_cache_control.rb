module Middleware
  # Files under /_next/static/ have a content hash in their name, so they can be cached forever. Everything else in
  # public/ (the HTML pages) keeps its name between deploys, so browsers must revalidate it or they keep showing an
  # old version of the app.
  class StaticCacheControl
    def initialize(app)
      @app = app
    end

    def call(env)
      status, headers, body = @app.call(env)

      if headers["cache-control"].to_s.start_with?("public")
        headers["cache-control"] =
          env["PATH_INFO"].to_s.start_with?("/_next/static/") ? "public, max-age=31536000, immutable" : "no-cache"
      end

      [ status, headers, body ]
    end
  end
end
