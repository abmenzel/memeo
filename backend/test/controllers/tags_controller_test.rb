require "test_helper"

class TagsControllerTest < ActionDispatch::IntegrationTest
  setup do
    @user = users(:one)
    @headers = auth_headers_for(@user)
    @tag = tags(:languages)
  end

  test "requires authentication" do
    get tags_path, as: :json

    assert_response :unauthorized
  end

  test "index lists only the user's own tags" do
    get tags_path, headers: @headers, as: :json

    assert_response :success
    assert_equal [ "Languages" ], response.parsed_body.map { |tag| tag["name"] }
  end

  test "create adds a tag for the user" do
    assert_difference -> { @user.tags.count }, 1 do
      post tags_path, params: { tag: { name: "Science", color: "blue" } }, headers: @headers, as: :json
    end

    assert_response :created
  end

  test "update changes the tag" do
    patch tag_path(@tag), params: { tag: { name: "Lang", color: "green" } }, headers: @headers, as: :json

    assert_response :success
    assert_equal [ "Lang", "green" ], [ @tag.reload.name, @tag.color ]
  end

  test "destroy deletes the tag" do
    delete tag_path(@tag), headers: @headers, as: :json

    assert_response :no_content
    assert_not Tag.exists?(@tag.id)
  end

  test "another user's tag can't be changed or deleted" do
    other = tags(:other_users_tag)

    patch tag_path(other), params: { tag: { name: "Mine now", color: "red" } }, headers: @headers, as: :json
    assert_response :not_found

    delete tag_path(other), headers: @headers, as: :json
    assert_response :not_found

    assert_equal "Private", other.reload.name
  end
end
