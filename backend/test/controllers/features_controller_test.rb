require "test_helper"

class FeaturesControllerTest < ActionDispatch::IntegrationTest
  test "reports whether password reset is available, without logging in" do
    get features_path, as: :json

    assert_response :success
    assert_equal({ "password_reset" => true }, response.parsed_body)
  end

  test "password reset is unavailable without email" do
    Rails.configuration.x.email_enabled = false

    get features_path, as: :json

    assert_equal({ "password_reset" => false }, response.parsed_body)
  ensure
    Rails.configuration.x.email_enabled = true
  end
end
