require "test_helper"

class SessionTest < ActiveSupport::TestCase
  test "generates a long random token" do
    first = users(:one).sessions.create!
    second = users(:one).sessions.create!

    assert_operator first.token.length, :>=, 24
    assert_not_equal first.token, second.token
  end
end
