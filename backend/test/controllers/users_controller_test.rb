require "test_helper"

class UsersControllerTest < ActionDispatch::IntegrationTest
  test "signing up creates a user and logs them in" do
    assert_difference -> { User.count }, 1 do
      post users_path, params: { user: { email_address: "New@Example.com", password: STRONG_PASSWORD } }, as: :json
    end

    assert_response :created
    assert_equal "new@example.com", response.parsed_body.dig("user", "email_address")

    get session_path, headers: { "Authorization" => "Bearer #{response.parsed_body["token"]}" }, as: :json
    assert_response :success
  end

  test "a weak password is rejected with a readable message" do
    assert_no_difference -> { User.count } do
      post users_path, params: { user: { email_address: "new@example.com", password: "short" } }, as: :json
    end

    assert_response :unprocessable_entity
    assert_equal "Password must be at least 15 characters", response.parsed_body["message"]
  end

  test "a breached password is rejected" do
    suffix = Digest::SHA1.hexdigest(STRONG_PASSWORD).upcase[5..]
    BreachedPasswords.fetcher = ->(_prefix) { "#{suffix}:7\n" }

    post users_path, params: { user: { email_address: "new@example.com", password: STRONG_PASSWORD } }, as: :json

    assert_response :unprocessable_entity
    assert_match "data breach", response.parsed_body["message"]
  end

  test "an email address can only be used once" do
    post users_path, params: { user: { email_address: users(:one).email_address, password: STRONG_PASSWORD } },
      as: :json

    assert_response :unprocessable_entity
  end

  test "signups are rate limited" do
    10.times { post users_path, params: { user: { email_address: "x@example.com", password: "short" } }, as: :json }
    post users_path, params: { user: { email_address: "y@example.com", password: STRONG_PASSWORD } }, as: :json

    assert_response :too_many_requests
  end
end
