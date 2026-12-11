require "test_helper"

class BreachedPasswordsTest < ActiveSupport::TestCase
  test "sends only the first 5 characters of the SHA-1 hash" do
    sent_prefix = nil
    BreachedPasswords.fetcher = ->(prefix) { sent_prefix = prefix; "" }

    BreachedPasswords.include?("password")

    assert_equal "5BAA6", sent_prefix
  end

  test "finds a password whose hash suffix is in the response" do
    BreachedPasswords.fetcher = ->(_prefix) { "0018A45C4D1DEF81644B54AB7F969B88D65:1\r\n1E4C9B93F3F0682250B6CF8331B7EE68FD8:3\r\n" }

    assert BreachedPasswords.include?("password")
  end

  test "ignores padding entries with a count of 0" do
    BreachedPasswords.fetcher = ->(_prefix) { "1E4C9B93F3F0682250B6CF8331B7EE68FD8:0\r\n" }

    assert_not BreachedPasswords.include?("password")
  end

  test "passes when the hash isn't in the response" do
    BreachedPasswords.fetcher = ->(_prefix) { "0018A45C4D1DEF81644B54AB7F969B88D65:1\r\n" }

    assert_not BreachedPasswords.include?("password")
  end

  test "passes when the API is unreachable" do
    BreachedPasswords.fetcher = ->(_prefix) { raise Net::OpenTimeout }

    assert_not BreachedPasswords.include?("password")
  end
end
