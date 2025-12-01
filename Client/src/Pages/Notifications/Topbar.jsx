import { Path } from "@/utils";

const Topbar = () => {
  return (
    <div className="flex flex-col ">
      <div className="w-full text-[14px] ">
        <Path />
      </div>
      <div className="flex justify-between items-center ">
        <h1 className="text-primary-blue text-[32px] capitalize">
          Notifications
        </h1>
      </div>
    </div>
  );
};

export default Topbar;
