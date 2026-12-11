class SessionsController < ApplicationController
  allow_unauthenticated_access only: :create
  rate_limit to: 10, within: 3.minutes, only: :create, with: -> { render_too_many_requests }

  def show
    render json: { user: Current.user }
  end

  def create
    params.expect(:email_address, :password)
    if user = User.authenticate_by(params.permit(:email_address, :password))
      start_new_session_for user
      render json: { token: Current.session.token, user: user }
    else
      render json: { message: "Incorrect email or password" }, status: :unauthorized
    end
  end

  def destroy
    terminate_session
    render json: {}
  end
end
