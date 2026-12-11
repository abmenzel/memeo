require "test_helper"

class PasswordPolicyTest < ActiveSupport::TestCase
  def error_for(password, email_address: "alice@example.com")
    PasswordPolicy.new(password, email_address: email_address).error
  end

  test "accepts a long passphrase without any digits or symbols" do
    assert_nil error_for(STRONG_PASSWORD)
  end

  test "accepts spaces and unicode" do
    assert_nil error_for("blåbærgrød med fløde 🍓")
  end

  test "rejects passwords shorter than the minimum length" do
    assert_equal "must be at least 15 characters", error_for("a" * 14)
  end

  test "counts characters, not bytes" do
    assert_equal "must be at least 15 characters", error_for("æøåæøåæøåæøåæø")
  end

  test "rejects repetitive passwords" do
    assert_equal "is too repetitive", error_for("abababababababab")
  end

  test "rejects passwords containing the email address name" do
    assert_equal "must not contain your email address or the name of this app",
      error_for("my name is ALICE and that is fine", email_address: "alice@example.com")
  end

  test "ignores very short email names" do
    assert_nil error_for("bob is a very common word", email_address: "bob@example.com")
  end

  test "rejects passwords containing the app name" do
    assert_equal "must not contain your email address or the name of this app",
      error_for("my memeo password is great")
  end

  test "rejects breached passwords" do
    suffix = Digest::SHA1.hexdigest(STRONG_PASSWORD).upcase[5..]
    BreachedPasswords.fetcher = ->(_prefix) { "#{suffix}:42\n" }

    assert_equal "has appeared in a known data breach, so choose a different one", error_for(STRONG_PASSWORD)
  end
end
