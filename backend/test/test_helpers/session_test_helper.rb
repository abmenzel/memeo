module SessionTestHelper
  def auth_headers_for(user)
    { "Authorization" => "Bearer #{user.sessions.create!.token}" }
  end
end

ActiveSupport.on_load(:action_dispatch_integration_test) do
  include SessionTestHelper
end
