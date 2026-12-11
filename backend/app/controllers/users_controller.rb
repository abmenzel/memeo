class UsersController < ApplicationController
  allow_unauthenticated_access only: %i[ create ]
  rate_limit to: 10, within: 3.minutes, only: :create, with: -> { render_too_many_requests }

  def create
    user = User.new(params.expect(user: [ :email_address, :password ]))

    if user.save
      start_new_session_for user
      render json: { token: Current.session.token, user: user }, status: :created
    else
      render json: { message: user.errors.full_messages.to_sentence }, status: :unprocessable_entity
    end
  end
end
