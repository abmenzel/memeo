require "test_helper"

class SessionsControllerTest < ActionDispatch::IntegrationTest
  setup { @user = users(:one) }

  test "logging in with valid credentials returns a token" do
    post session_path, params: { email_address: @user.email_address, password: "password" }, as: :json

    assert_response :success
    token = response.parsed_body["token"]
    assert_equal @user.sessions.last.token, token
    assert_equal @user.email_address, response.parsed_body.dig("user", "email_address")
    assert_nil response.parsed_body.dig("user", "password_digest")
  end

  test "email addresses are matched case-insensitively" do
    post session_path, params: { email_address: " ONE@example.com ", password: "password" }, as: :json

    assert_response :success
  end

  test "a wrong password and an unknown email get the same response" do
    post session_path, params: { email_address: @user.email_address, password: "wrong" }, as: :json
    wrong_password = [ response.status, response.parsed_body ]

    post session_path, params: { email_address: "nobody@example.com", password: "wrong" }, as: :json
    unknown_email = [ response.status, response.parsed_body ]

    assert_equal 401, wrong_password.first
    assert_equal wrong_password, unknown_email
  end

  test "missing credentials are rejected" do
    post session_path, params: { email_address: @user.email_address }, as: :json

    assert_response :bad_request
  end

  test "login attempts are rate limited" do
    10.times { post session_path, params: { email_address: @user.email_address, password: "wrong" }, as: :json }
    post session_path, params: { email_address: @user.email_address, password: "password" }, as: :json

    assert_response :too_many_requests
    assert_equal "Too many attempts. Try again in a few minutes.", response.parsed_body["message"]
  end

  test "show returns the current user" do
    get session_path, headers: auth_headers_for(@user), as: :json

    assert_response :success
    assert_equal @user.id, response.parsed_body.dig("user", "id")
  end

  test "show without a valid token is unauthorized" do
    get session_path, as: :json
    assert_response :unauthorized

    get session_path, headers: { "Authorization" => "Bearer not-a-real-token" }, as: :json
    assert_response :unauthorized

    get session_path, headers: { "Authorization" => "" }, as: :json
    assert_response :unauthorized
  end

  test "logging out invalidates the token on the server" do
    headers = auth_headers_for(@user)

    assert_difference -> { @user.sessions.count }, -1 do
      delete session_path, headers: headers, as: :json
    end
    assert_response :success

    get session_path, headers: headers, as: :json
    assert_response :unauthorized
  end
end
