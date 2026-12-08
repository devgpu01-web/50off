from django.conf import settings


class DeskSecurityMiddleware:
    """Extra headers for everything under the private admin path: no caching, no indexing, strict CSP."""

    def __init__(self, get_response):
        self.get_response = get_response
        self.prefix = f"/{settings.ADMIN_URL}/"

    def __call__(self, request):
        response = self.get_response(request)
        if request.path.startswith(self.prefix):
            response["Cache-Control"] = "no-store, private"
            response["X-Robots-Tag"] = "noindex, nofollow"
            if not request.path.startswith(self.prefix + "manage/"):  # Django admin brings its own inline scripts
                response["Content-Security-Policy"] = ("default-src 'self'; img-src 'self' data: blob:; "
                                                       "style-src 'self' 'unsafe-inline'; script-src 'self'; "
                                                       "frame-ancestors 'none'; form-action 'self'; base-uri 'self'")
        return response
