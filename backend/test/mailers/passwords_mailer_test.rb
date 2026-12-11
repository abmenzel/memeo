require "test_helper"

class PasswordsMailerTest < ActionMailer::TestCase
  setup { @user = users(:one) }

  test "reset links to the frontend with the token in the URL fragment" do
    email = PasswordsMailer.reset(@user)

    assert_equal [ @user.email_address ], email.to
    assert_equal "Reset your Memeo password", email.subject
    link = email.text_part.body.to_s[%r{http://example\.com/reset-password#token=\S+}]
    assert link, "expected a reset link in the email"
    assert_equal @user, User.find_by_password_reset_token(link.split("#token=").last)
    assert_includes email.html_part.body.to_s, link
    assert_includes email.text_part.body.to_s, "15 minutes"
  end

  test "changed tells the user and links to the forgot password page" do
    email = PasswordsMailer.changed(@user)

    assert_equal "Your Memeo password was changed", email.subject
    assert_includes email.text_part.body.to_s, "http://example.com/forgot-password"
  end

  test "emails with links aren't sent without BASE_URL" do
    original = Rails.configuration.x.app_url
    Rails.configuration.x.app_url = nil

    assert_raises(RuntimeError) { PasswordsMailer.reset(@user).deliver_now }
  ensure
    Rails.configuration.x.app_url = original
  end
end
