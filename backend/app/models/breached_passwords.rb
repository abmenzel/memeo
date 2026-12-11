require "net/http"

# Have I Been Pwned's k-anonymity API: only the first 5 characters of the SHA-1 hash leave the server. If the API is
# unreachable the check passes, so an outage never blocks signups.
class BreachedPasswords
  def self.fetch_range(prefix)
    uri = URI("https://api.pwnedpasswords.com/range/#{prefix}")
    request = Net::HTTP::Get.new(uri, "Add-Padding" => "true", "User-Agent" => "Memeo")
    response = Net::HTTP.start(uri.host, uri.port, use_ssl: true, open_timeout: 3, read_timeout: 3) do |http|
      http.request(request)
    end
    response.value
    response.body
  end

  # Tests replace this with a fake.
  class_attribute :fetcher, default: method(:fetch_range)

  def self.include?(password)
    prefix, suffix = Digest::SHA1.hexdigest(password).upcase.then { |digest| [ digest[0, 5], digest[5..] ] }

    fetcher.call(prefix).each_line.any? do |line|
      hash_suffix, count = line.strip.split(":")
      hash_suffix == suffix && count.to_i.positive?
    end
  rescue StandardError => error
    Rails.logger.warn("Breached password check skipped: #{error.class}: #{error.message}")
    false
  end
end
