require "test_helper"

class UserTest < ActiveSupport::TestCase
  test "downcases and strips email_address" do
    user = User.new(email_address: " DOWNCASED@EXAMPLE.COM ")
    assert_equal("downcased@example.com", user.email_address)
  end

  test "new passwords must meet the password policy" do
    user = User.new(email_address: "new@example.com", password: "short")

    assert_not user.valid?
    assert_includes user.errors.full_messages, "Password must be at least 15 characters"
  end

  test "existing users with older, shorter passwords stay valid" do
    user = users(:one)

    assert user.valid?
    assert user.authenticate("password")
  end

  test "as_json never includes the password digest" do
    assert_not_includes users(:one).as_json.keys, "password_digest"
  end
end
