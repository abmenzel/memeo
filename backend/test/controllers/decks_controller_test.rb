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

  test "update rejects a name longer than the limit" do
    patch deck_path(@deck), params: { deck: { name: "a" * (Deck::NAME_MAX_LENGTH + 1) } }, headers: @headers, as: :json

    assert_response :unprocessable_entity
    assert_equal "Spanish", @deck.reload.name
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

  test "index lists decks in their saved order" do
    french = @user.decks.create!(name: "French")
    french.update_columns(position: -1)

    get decks_path, headers: @headers, as: :json

    assert_equal [ "French", "Spanish" ], response.parsed_body.map { |deck| deck["name"] }
  end

  test "create puts the new deck last" do
    post decks_path, params: { deck: { name: "French" } }, headers: @headers, as: :json

    assert_operator Deck.find(response.parsed_body["id"]).position, :>, @deck.reload.position
  end

  test "order saves the new order of the user's decks" do
    french = @user.decks.create!(name: "French")

    patch deck_order_path, params: { deck_ids: [ french.id, @deck.id ] }, headers: @headers, as: :json

    assert_response :no_content
    assert_equal [ 0, 1 ], [ french.reload.position, @deck.reload.position ]
  end

  test "order ignores decks that belong to someone else" do
    other_deck = decks(:other_users_deck)

    assert_no_changes -> { other_deck.reload.position } do
      patch deck_order_path, params: { deck_ids: [ @deck.id, other_deck.id ] }, headers: @headers, as: :json
    end

    assert_response :no_content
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
