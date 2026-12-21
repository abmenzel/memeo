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

  test "create rejects text longer than the limits" do
    too_long = { front: "a" * (Card::FRONT_MAX_LENGTH + 1), back: "b" * (Card::BACK_MAX_LENGTH + 1) }

    assert_no_difference -> { @deck.cards.count } do
      post deck_cards_path(@deck), params: { card: too_long }, headers: @headers, as: :json
    end

    assert_response :unprocessable_entity
    assert_equal %w[back front], response.parsed_body.keys.sort
  end

  test "update keeps fractional ratings" do
    patch deck_card_path(@deck, @card), params: { card: { rating: 0.8 } }, headers: @headers, as: :json

    assert_response :success
    assert_equal 0.8, response.parsed_body["rating"]
    assert_equal 0.8, @card.reload.rating
  end

  test "update can still rate a card whose text predates the limits" do
    @card.update_columns(back: "b" * (Card::BACK_MAX_LENGTH + 1))

    patch deck_card_path(@deck, @card), params: { card: { front: @card.front, back: @card.back, rating: 3 } },
      headers: @headers, as: :json

    assert_response :success
    assert_equal 3, @card.reload.rating
  end

  test "update can shorten a card that stays over the limit, but not lengthen it" do
    @card.update_columns(back: "b" * (Card::BACK_MAX_LENGTH + 10))
    shorter = "b" * (Card::BACK_MAX_LENGTH + 5)

    patch deck_card_path(@deck, @card), params: { card: { back: shorter } }, headers: @headers, as: :json
    assert_response :success

    patch deck_card_path(@deck, @card), params: { card: { back: "#{shorter}b" } }, headers: @headers, as: :json
    assert_response :unprocessable_entity
    assert_equal shorter, @card.reload.back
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
