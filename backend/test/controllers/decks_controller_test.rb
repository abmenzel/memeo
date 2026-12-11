require "test_helper"

class DecksControllerTest < ActionDispatch::IntegrationTest
  setup do
    @user = users(:one)
    @headers = auth_headers_for(@user)
    @deck = decks(:spanish)
  end

  test "requires authentication" do
    get decks_path, as: :json

    assert_response :unauthorized
  end

  test "index lists only the user's own decks, with cards and tags" do
    @deck.tags << tags(:languages)

    get decks_path, headers: @headers, as: :json

    assert_response :success
    assert_equal [ @deck.id ], response.parsed_body.map { |deck| deck["id"] }
    assert_equal [ "Hola" ], response.parsed_body.first["cards"].map { |card| card["front"] }
    assert_equal [ "Languages" ], response.parsed_body.first["tags"].map { |tag| tag["name"] }
  end

  test "show returns the deck" do
    get deck_path(@deck), headers: @headers, as: :json

    assert_response :success
    assert_equal "Spanish", response.parsed_body["name"]
  end

  test "create adds a deck for the user" do
    assert_difference -> { @user.decks.count }, 1 do
      post decks_path, params: { deck: { name: "French" } }, headers: @headers, as: :json
    end

    assert_response :created
  end

  test "create requires a name" do
    post decks_path, params: { deck: { name: "" } }, headers: @headers, as: :json

    assert_response :unprocessable_entity
  end

  test "update renames the deck and sets its tags" do
    patch deck_path(@deck), params: { deck: { name: "Español" }, tag_ids: [ tags(:languages).id ] },
      headers: @headers, as: :json

    assert_response :success
    assert_equal "Español", @deck.reload.name
    assert_equal [ tags(:languages) ], @deck.tags
  end

  test "update ignores tags that belong to someone else" do
    patch deck_path(@deck), params: { deck: { name: "Spanish" }, tag_ids: [ tags(:other_users_tag).id ] },
      headers: @headers, as: :json

    assert_response :success
    assert_empty @deck.reload.tags
  end

  test "destroy deletes the deck and its cards" do
    assert_difference -> { Card.count }, -1 do
      delete deck_path(@deck), headers: @headers, as: :json
    end

    assert_response :no_content
    assert_not Deck.exists?(@deck.id)
  end

  test "another user's deck can't be read, changed or deleted" do
    other = decks(:other_users_deck)

    get deck_path(other), headers: @headers, as: :json
    assert_response :not_found

    patch deck_path(other), params: { deck: { name: "Mine now" } }, headers: @headers, as: :json
    assert_response :not_found

    delete deck_path(other), headers: @headers, as: :json
    assert_response :not_found

    assert_equal "Someone else's deck", other.reload.name
  end
end
