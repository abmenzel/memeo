require "test_helper"

class StaticCacheControlTest < ActiveSupport::TestCase
  def cache_control_for(path, upstream_cache_control:)
    app = ->(_env) { [ 200, { "cache-control" => upstream_cache_control }, [ "" ] ] }
    _status, headers, _body = Middleware::StaticCacheControl.new(app).call("PATH_INFO" => path)
    headers["cache-control"]
  end

  test "HTML pages must be revalidated, so deploys reach users" do
    assert_equal "no-cache", cache_control_for("/login", upstream_cache_control: "public, max-age=31556952")
    assert_equal "no-cache", cache_control_for("/manifest.json", upstream_cache_control: "public, max-age=31556952")
  end

  test "fingerprinted Next.js files are cached forever" do
    assert_equal "public, max-age=31536000, immutable",
      cache_control_for("/_next/static/chunks/abc123.js", upstream_cache_control: "public, max-age=31556952")
  end

  test "API responses are left alone" do
    assert_equal "max-age=0, private, must-revalidate",
      cache_control_for("/api/decks", upstream_cache_control: "max-age=0, private, must-revalidate")
  end
end
