import { ZapIcon } from "lucide-react"

const RatelimitedUI = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="bg-primary/10 border border-primary/30 rounded-lg shadow-md">
      <div className="flex flex-col items-center justify-center p-6 ">
        <div className="flex-shrink-0 bg-primary/20 rounded-full p-4 md:mb-0 md:mr-6">
        <ZapIcon className="size-10 text-primary" />

        </div>
        <div className="flex-1 text-center md:text-left">
            <h3 className="text-xl font-bold mb-2">Rate Limited Reached</h3>
            <p className="text-base-content mb-1">You have reached the rate limit for requests. Please wait a moment before trying again.</p>
            <p className="text-sm text-base-content/70">
              This is a temporary restriction to prevent abuse of our services.
            </p>
        </div>
      </div>
      </div>     
    </div>
  )
}

export default RatelimitedUI
