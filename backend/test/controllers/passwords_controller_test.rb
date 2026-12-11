require "test_helper"

class PasswordsControllerTest < ActionDispatch::IntegrationTest
  include ActionMailer::TestHelper

  NEW_PASSWORD = "a brand new passphrase".freeze

  setup { @user = users(:one) }

  test "requesting a reset emails a link to a known user" do
    assert_enqueued_email_with PasswordsMailer, :reset, args: [ @user ] do
      post password_path, params: { email_address: @user.email_address }, as: :json
    end

    assert_response :accepted
  end

  test "an unknown email gets the same response but no email" do
    post password_path, params: { email_address: @user.email_address }, as: :json
    known = [ response.status, response.parsed_body ]

    assert_no_enqueued_emails do
      post password_path, params: { email_address: "nobody@example.com" }, as: :json
    end

    assert_equal known, [ response.status, response.parsed_body ]
  end

  test "without email set up, a reset request says so and sends nothing" do
    Rails.configuration.x.email_enabled = false

    assert_no_enqueued_emails do
      post password_path, params: { email_address: @user.email_address }, as: :json
    end

    assert_response :service_unavailable
    assert_equal "Password reset isn't available.", response.parsed_body["message"]
  ensure
    Rails.configuration.x.email_enabled = true
  end

  test "requesting a reset without an email is a bad request" do
    post password_path, params: {}, as: :json

    assert_response :bad_request
  end

  test "reset requests are rate limited" do
    5.times { post password_path, params: { email_address: @user.email_address }, as: :json }
    post password_path, params: { email_address: @user.email_address }, as: :json

    assert_response :too_many_requests
  end

  test "reset attempts are rate limited separately from reset requests" do
    10.times { put password_path, params: reset_params(token: "not-a-token"), as: :json }
    put password_path, params: reset_params, as: :json
    assert_response :too_many_requests

    post password_path, params: { email_address: @user.email_address }, as: :json
    assert_response :accepted
  end

  test "a valid token sets the new password, logs out every session and sends a notification" do
    other_device = auth_headers_for(@user)

    assert_enqueued_email_with PasswordsMailer, :changed, args: [ @user ] do
      put password_path, params: reset_params, as: :json
    end

    assert_response :success
    assert @user.reload.authenticate(NEW_PASSWORD)
    assert_empty @user.sessions

    get session_path, headers: other_device, as: :json
    assert_response :unauthorized
  end

  test "a successful reset doesn't log the user in" do
    put password_path, params: reset_params, as: :json

    assert_nil response.parsed_body["token"]
  end

  test "a token only works once" do
    token = @user.password_reset_token
    put password_path, params: reset_params(token: token), as: :json
    assert_response :success

    put password_path, params: reset_params(token: token, password: "yet another passphrase"), as: :json

    assert_response :gone
    assert_match "invalid or has expired", response.parsed_body["message"]
  end

  test "a token expires after 15 minutes" do
    token = @user.password_reset_token

    travel 16.minutes do
      put password_path, params: reset_params(token: token), as: :json
    end

    assert_response :gone
    assert_match "invalid or has expired", response.parsed_body["message"]
  end

  test "an invalid or missing token is rejected" do
    put password_path, params: reset_params(token: "not-a-token"), as: :json
    assert_response :gone

    put password_path, params: { password: NEW_PASSWORD, password_confirmation: NEW_PASSWORD }, as: :json
    assert_response :gone
  end

  test "the new password must meet the password policy" do
    put password_path, params: reset_params(password: "short"), as: :json

    assert_response :unprocessable_entity
    assert_equal "Password must be at least 15 characters", response.parsed_body["message"]
    assert @user.reload.authenticate("password")
  end

  test "a blank password is rejected" do
    put password_path, params: reset_params(password: ""), as: :json

    assert_response :unprocessable_entity
    assert_equal "Password can't be blank", response.parsed_body["message"]
    assert @user.reload.authenticate("password")
  end

  test "the confirmation must match" do
    put password_path, params: reset_params(password_confirmation: "something completely different"), as: :json

    assert_response :unprocessable_entity
    assert_match "doesn't match", response.parsed_body["message"]
    assert @user.reload.authenticate("password")
  end

  test "a failed attempt leaves the token usable" do
    token = @user.password_reset_token
    put password_path, params: reset_params(token: token, password: "short"), as: :json

    put password_path, params: reset_params(token: token), as: :json

    assert_response :success
  end

  private
    def reset_params(token: @user.password_reset_token, password: NEW_PASSWORD, password_confirmation: password)
      { token: token, password: password, password_confirmation: password_confirmation }
    end
end
