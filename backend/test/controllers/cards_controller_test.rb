require "test_helper"

class CardsControllerTest < ActionDispatch::IntegrationTest
  setup do
    @headers = auth_headers_for(users(:one))
    @deck = decks(:spanish)
    @card = cards(:hola)
  end

  test "requires authentication" do
    get deck_cards_path(@deck), as: :json

    assert_response :unauthorized
  end

  test "index lists the deck's cards" do
    get deck_cards_path(@deck), headers: @headers, as: :json

    assert_response :success
    assert_equal [ "Hola" ], response.parsed_body.map { |card| card["front"] }
  end

  test "show returns the card" do
    get deck_card_path(@deck, @card), headers: @headers, as: :json

    assert_response :success
    assert_equal "Hello", response.parsed_body["back"]
  end

  test "create adds a card to the deck" do
    assert_difference -> { @deck.cards.count }, 1 do
      post deck_cards_path(@deck), params: { card: { front: "Adiós", back: "Goodbye" } }, headers: @headers,
        as: :json
    end

    assert_response :created
  end

  test "update changes the card and its rating" do
    patch deck_card_path(@deck, @card), params: { card: { front: "Hola", back: "Hi", rating: 4 } },
      headers: @headers, as: :json

    assert_response :success
    assert_equal [ "Hi", 4 ], [ @card.reload.back, @card.rating ]
  end

  test "destroy deletes the card" do
    delete deck_card_path(@deck, @card), headers: @headers, as: :json

    assert_response :no_content
    assert_not Card.exists?(@card.id)
  end

  test "another user's cards can't be read, added to, changed or deleted" do
    other_deck = decks(:other_users_deck)
    other_card = cards(:other_users_card)

    get deck_cards_path(other_deck), headers: @headers, as: :json
    assert_response :not_found

    post deck_cards_path(other_deck), params: { card: { front: "x", back: "y" } }, headers: @headers, as: :json
    assert_response :not_found

    patch deck_card_path(other_deck, other_card), params: { card: { front: "x" } }, headers: @headers, as: :json
    assert_response :not_found

    delete deck_card_path(other_deck, other_card), headers: @headers, as: :json
    assert_response :not_found

    # The user's own deck in the URL doesn't help either: the card must belong to that deck.
    get deck_card_path(@deck, other_card), headers: @headers, as: :json
    assert_response :not_found

    assert_equal "Secret", other_card.reload.front
  end
end
